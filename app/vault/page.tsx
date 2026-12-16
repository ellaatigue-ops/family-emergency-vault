"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  BackupCodeEntry,
  computeKeyFingerprint,
  decryptVaultItem,
  EncryptedVaultItemPayload,
  encryptVaultItem,
  generateEmergencyKey,
  generateVaultDEK,
  unwrapDEKWithSecret,
  VaultItemPlaintext,
  wrapDEKWithSecret,
  WrappedKeyBundle,
} from "@/lib/crypto";
import { useAutoLock } from "@/hooks/useAutoLock";
import { useLanguage } from "@/components/LanguageProvider";
import TrustedContactsManager from "@/components/TrustedContactsManager";
import LocalVaultImporter from "@/components/LocalVaultImporter";
import type { ImportedVaultDraft, VaultCategory } from "@/lib/importers";

interface DecryptedVaultItem extends VaultItemPlaintext {
  id: string;
  category: VaultCategory;
  createdAt: string;
}

interface KeyBundleRow {
  owner_id: string;
  key_version: number;
  master_wrapped_dek: WrappedKeyBundle;
  emergency_wrapped_dek: WrappedKeyBundle;
  emergency_key_fingerprint: string;
}

const HANDOFF_KEY = "family_vault_pending_kit";

export default function VaultPage() {
  const router = useRouter();
  const { t } = useLanguage();

  // Auth & key-bundle state
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [keyBundle, setKeyBundle] = useState<KeyBundleRow | null>(null);

  // In-memory DEK only (never written to localStorage/cookies)
  const dekRef = useRef<CryptoKey | null>(null);
  const clipboardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lock/Unlock & Setup state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [masterPassword, setMasterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoLockNotice, setAutoLockNotice] = useState(false);

  // Freshly generated/rotated Emergency Key (shown once in banner for printing)
  const [freshEmergencyKey, setFreshEmergencyKey] = useState<string | null>(null);
  const [freshKeyBannerType, setFreshKeyBannerType] = useState<"setup" | "rotated">("setup");

  // Vault items
  const [items, setItems] = useState<DecryptedVaultItem[]>([]);
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New item form
  const [service, setService] = useState("");
  const [category, setCategory] = useState<VaultCategory>("recovery_key");
  const [recoveryKeyInput, setRecoveryKeyInput] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAccountBundle = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCheckingAuth(false);
      return;
    }
    setCheckingAuth(true);
    try {
      const supabase = getSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setUserId(null);
        setUserEmail(null);
        setKeyBundle(null);
        return;
      }

      setUserId(user.id);
      setUserEmail(user.email || null);

      const { data: bundleRow, error } = await supabase
        .from("vault_key_bundles")
        .select(
          "owner_id, key_version, master_wrapped_dek, emergency_wrapped_dek, emergency_key_fingerprint"
        )
        .eq("owner_id", user.id)
        .maybeSingle();

      if (error) throw error;
      setKeyBundle((bundleRow as KeyBundleRow | null) || null);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to inspect vault state."
      );
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    loadAccountBundle();
    return () => {
      dekRef.current = null;
      if (clipboardTimerRef.current) clearTimeout(clipboardTimerRef.current);
    };
  }, [loadAccountBundle]);

  const handleLock = useCallback((isAuto = false) => {
    dekRef.current = null;
    setMasterPassword("");
    setConfirmPassword("");
    setItems([]);
    setVisibleKeys({});
    setIsUnlocked(false);
    setFreshEmergencyKey(null);
    setErrorMsg(null);
    setAutoLockNotice(isAuto);
  }, []);

  const handleAutoLock = useCallback(() => {
    handleLock(true);
  }, [handleLock]);

  useAutoLock(isUnlocked, handleAutoLock);

  // First-time Vault Initialization: Generate 256-bit DEK + Dual-Wrap (Master + Paper Emergency Key)
  const handleInitializeVault = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (masterPassword.length < 10 || masterPassword !== confirmPassword) {
      setErrorMsg(t.vault.setupMismatch);
      return;
    }
    if (!userId) return;

    setBusy(true);
    try {
      const dek = await generateVaultDEK(true);
      const emergencyKey = generateEmergencyKey();
      const fingerprint = await computeKeyFingerprint(emergencyKey);

      const [masterWrapped, emergencyWrapped] = await Promise.all([
        wrapDEKWithSecret(dek, masterPassword),
        wrapDEKWithSecret(dek, emergencyKey),
      ]);

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("vault_key_bundles")
        .insert({
          owner_id: userId,
          key_version: 2,
          master_wrapped_dek: masterWrapped,
          emergency_wrapped_dek: emergencyWrapped,
          emergency_key_fingerprint: fingerprint,
        })
        .select(
          "owner_id, key_version, master_wrapped_dek, emergency_wrapped_dek, emergency_key_fingerprint"
        )
        .single();

      if (error || !data) throw error;

      dekRef.current = dek;
      setKeyBundle(data as KeyBundleRow);
      setFreshEmergencyKey(emergencyKey);
      setFreshKeyBannerType("setup");
      setMasterPassword("");
      setConfirmPassword("");
      setItems([]);
      setIsUnlocked(true);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to initialize vault."
      );
    } finally {
      setBusy(false);
    }
  };

  // Unlock existing vault by unwrapping master_wrapped_dek locally
  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setAutoLockNotice(false);

    if (!userId || !keyBundle) return;

    setBusy(true);
    try {
      // Unwrap as extractable=true so the owner can rotate Emergency Key without re-entering Master Password;
      // DEK stays strictly in memory and is wiped on lock / auto-lock / unmount.
      const dek = await unwrapDEKWithSecret(
        keyBundle.master_wrapped_dek,
        masterPassword,
        true
      );

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("vault_items")
        .select("id, category, encrypted_payload, created_at")
        .eq("owner_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const decryptedList: DecryptedVaultItem[] = [];
      for (const row of data || []) {
        const plain = await decryptVaultItem<VaultItemPlaintext>(
          dek,
          userId,
          row.id,
          row.encrypted_payload as EncryptedVaultItemPayload
        );
        decryptedList.push({
          id: row.id,
          category: row.category as VaultCategory,
          createdAt: row.created_at,
          ...plain,
        });
      }

      dekRef.current = dek;
      setItems(decryptedList);
      setMasterPassword("");
      setIsUnlocked(true);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Invalid Master Password."
      );
    } finally {
      setBusy(false);
    }
  };

  // Rotate Paper Emergency Key without re-encrypting any vault items
  const handleRotateEmergencyKey = async () => {
    if (!dekRef.current || !userId || !keyBundle) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const nextKey = generateEmergencyKey();
      const nextFingerprint = await computeKeyFingerprint(nextKey);
      const nextEmergencyWrapped = await wrapDEKWithSecret(dekRef.current, nextKey);

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("vault_key_bundles")
        .update({
          emergency_wrapped_dek: nextEmergencyWrapped,
          emergency_key_fingerprint: nextFingerprint,
          updated_at: new Date().toISOString(),
        })
        .eq("owner_id", userId)
        .select(
          "owner_id, key_version, master_wrapped_dek, emergency_wrapped_dek, emergency_key_fingerprint"
        )
        .single();

      if (error || !data) throw error;

      setKeyBundle(data as KeyBundleRow);
      setFreshEmergencyKey(nextKey);
      setFreshKeyBannerType("rotated");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to rotate emergency key."
      );
    } finally {
      setBusy(false);
    }
  };

  const openKitWithFreshKey = () => {
    if (!freshEmergencyKey) return;
    try {
      window.sessionStorage.setItem(
        HANDOFF_KEY,
        JSON.stringify({
          ownerEmail: userEmail || "",
          emergencyKey: freshEmergencyKey,
        })
      );
    } catch {
      // Ignore storage error
    }
    router.push("/emergency-kit");
  };

  // Add encrypted item (pre-generated UUID so AAD binds to owner_id:item_id before insert)
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dekRef.current || !userId || !service.trim() || !recoveryKeyInput.trim()) {
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      const itemId = globalThis.crypto.randomUUID();
      const backupCodes: BackupCodeEntry[] | undefined =
        category === "backup_codes"
          ? recoveryKeyInput
              .split(/[,\n]+/)
              .map((s) => s.trim())
              .filter(Boolean)
              .map((code) => ({ code, used: false }))
          : undefined;

      const plaintext: VaultItemPlaintext = {
        service: service.trim(),
        recoveryKey: category === "backup_codes" ? "" : recoveryKeyInput.trim(),
        backupCodes,
        notes: notes.trim(),
      };

      const encryptedPayload = await encryptVaultItem(
        dekRef.current,
        userId,
        itemId,
        plaintext
      );

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("vault_items")
        .insert({
          id: itemId,
          owner_id: userId,
          category,
          encrypted_payload: encryptedPayload,
        })
        .select("id, category, created_at")
        .single();

      if (error || !data) throw error;

      setItems((prev) => [
        {
          id: data.id,
          category: data.category as VaultCategory,
          createdAt: data.created_at,
          ...plaintext,
        },
        ...prev,
      ]);

      setService("");
      setRecoveryKeyInput("");
      setNotes("");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save item.");
    } finally {
      setSaving(false);
    }
  };

  // Batch-encrypt locally imported drafts (CSV / TXT / JSON) with AAD binding and insert into Supabase
  const handleImportSelected = async (drafts: ImportedVaultDraft[]) => {
    if (!dekRef.current || !userId || drafts.length === 0) return;

    const prepared = await Promise.all(
      drafts.map(async (draft) => {
        const itemId = globalThis.crypto.randomUUID();
        const plaintext: VaultItemPlaintext = {
          service: draft.service,
          recoveryKey: draft.recoveryKey,
          backupCodes: draft.backupCodes,
          notes: draft.notes,
        };
        const encryptedPayload = await encryptVaultItem(
          dekRef.current!,
          userId,
          itemId,
          plaintext
        );
        return {
          row: {
            id: itemId,
            owner_id: userId,
            category: draft.category,
            encrypted_payload: encryptedPayload,
          },
          plaintext,
          category: draft.category,
        };
      })
    );

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("vault_items")
      .insert(prepared.map((p) => p.row))
      .select("id, category, created_at");

    if (error || !data) {
      throw new Error(error?.message || "Failed to save imported items.");
    }

    const byId = new Map(prepared.map((p) => [p.row.id, p]));
    const newlyDecrypted: DecryptedVaultItem[] = data.map((saved) => {
      const match = byId.get(saved.id)!;
      return {
        id: saved.id,
        category: saved.category as VaultCategory,
        createdAt: saved.created_at,
        ...match.plaintext,
      };
    });

    setItems((prev) => [...newlyDecrypted, ...prev]);
  };

  // Toggle individual 2FA backup code used status & re-encrypt item with fresh IV
  const handleToggleBackupCode = async (item: DecryptedVaultItem, idx: number) => {
    if (!dekRef.current || !userId || !item.backupCodes) return;

    const updatedCodes = item.backupCodes.map((entry, i) =>
      i === idx ? { ...entry, used: !entry.used } : entry
    );

    const updatedPlain: VaultItemPlaintext = {
      service: item.service,
      recoveryKey: item.recoveryKey,
      backupCodes: updatedCodes,
      notes: item.notes,
    };

    try {
      const encryptedPayload = await encryptVaultItem(
        dekRef.current,
        userId,
        item.id,
        updatedPlain
      );

      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("vault_items")
        .update({
          encrypted_payload: encryptedPayload,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) throw error;

      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, backupCodes: updatedCodes } : row
        )
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update backup code."
      );
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!window.confirm(t.vault.deleteConfirm)) return;
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("vault_items").delete().eq("id", id);
    if (!error) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // Copy with 30-second clipboard auto-clear
  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    if (clipboardTimerRef.current) clearTimeout(clipboardTimerRef.current);
    clipboardTimerRef.current = setTimeout(async () => {
      try {
        await navigator.clipboard.writeText("");
      } catch {
        // Ignore if document is unfocused
      }
      setCopiedId(null);
    }, 30_000);
  };

  const handleSignOut = async () => {
    handleLock(false);
    if (isSupabaseConfigured) {
      await getSupabaseClient().auth.signOut();
    }
    router.push("/login");
  };

  if (checkingAuth) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <p className="text-sm text-slate-500">...</p>
      </main>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-slate-900">{t.vault.headerTitle}</h1>
          <p className="text-sm text-slate-600">{t.login.missingConfig}</p>
          <Link
            href="/emergency-kit"
            className="inline-block px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg"
          >
            {t.home.ctaKit}
          </Link>
        </div>
      </main>
    );
  }

  if (!userId) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-slate-900">{t.vault.unlockTitle}</h1>
          <p className="text-sm text-slate-600">{t.vault.needLogin}</p>
          <Link
            href="/login"
            className="inline-block px-6 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800"
          >
            {t.nav.signIn}
          </Link>
        </div>
      </main>
    );
  }

  // First-time Vault Setup (no vault_key_bundles row yet)
  if (!keyBundle && !isUnlocked) {
    return (
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-xs space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {t.vault.setupTitle}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {t.vault.setupDesc}
            </p>
          </div>

          <form onSubmit={handleInitializeVault} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t.vault.masterPasswordLabel}
              </label>
              <input
                type="password"
                required
                minLength={10}
                dir="ltr"
                value={masterPassword}
                onChange={(e) => setMasterPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t.vault.setupConfirmLabel}
              </label>
              <input
                type="password"
                required
                minLength={10}
                dir="ltr"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            {errorMsg && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 px-4 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {busy ? t.vault.unlocking : t.vault.setupButton}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // Locked Screen
  if (!isUnlocked) {
    return (
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-xs space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {t.vault.unlockTitle}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {t.vault.unlockDesc}
            </p>
          </div>

          {autoLockNotice && (
            <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
              {t.vault.autoLockNotice}
            </p>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t.vault.masterPasswordLabel}
              </label>
              <input
                type="password"
                required
                dir="ltr"
                value={masterPassword}
                onChange={(e) => setMasterPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            {errorMsg && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 px-4 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {busy ? t.vault.unlocking : t.vault.unlockButton}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // Unlocked Vault Dashboard
  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {t.vault.headerTitle}
            </h1>
            <p className="text-xs text-emerald-700 font-medium mt-0.5">
              ● {t.vault.headerStatus}
              {keyBundle?.emergency_key_fingerprint && (
                <span dir="ltr" className="text-slate-500 font-mono ms-2">
                  (Kit FP: {keyBundle.emergency_key_fingerprint})
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRotateEmergencyKey}
              disabled={busy}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              {t.vault.rotateKey}
            </button>
            <button
              type="button"
              onClick={() => handleLock(false)}
              className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
            >
              {t.vault.lockVault}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              {t.vault.signOut}
            </button>
          </div>
        </header>

        {/* One-time Fresh Emergency Key Banner */}
        {freshEmergencyKey && (
          <section className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 space-y-3">
            <p className="text-sm font-semibold text-amber-950">
              {freshKeyBannerType === "setup"
                ? t.vault.setupSuccessBanner
                : t.vault.rotatedBanner}
            </p>
            <div
              dir="ltr"
              className="font-mono text-base font-bold bg-white border border-amber-300 rounded-lg px-4 py-2.5 text-center select-all text-slate-900"
            >
              {freshEmergencyKey}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openKitWithFreshKey}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                {t.vault.openKitAfterSetup}
              </button>
              <button
                type="button"
                onClick={() => setFreshEmergencyKey(null)}
                className="px-4 py-2 bg-white border border-amber-300 text-amber-900 text-xs font-semibold rounded-lg hover:bg-amber-100 cursor-pointer"
              >
                {t.vault.dismiss}
              </button>
            </div>
          </section>
        )}

        {errorMsg && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-4">
            {errorMsg}
          </div>
        )}

        {/* Local File Importer (CSV / TXT / JSON — 100% browser-local) */}
        <LocalVaultImporter onImportSelected={handleImportSelected} />

        {/* Add Recovery Item Form */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {t.vault.addItemTitle}
          </h2>
          <form onSubmit={handleAddItem} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.vault.serviceLabel}
                </label>
                <input
                  type="text"
                  required
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder={t.vault.servicePlaceholder}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.vault.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VaultCategory)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="recovery_key">{t.vault.categories.recovery_key}</option>
                  <option value="backup_codes">{t.vault.categories.backup_codes}</option>
                  <option value="seed_phrase">{t.vault.categories.seed_phrase}</option>
                  <option value="account_map">{t.vault.categories.account_map}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.vault.secretLabel}
              </label>
              <textarea
                required
                rows={2}
                dir="ltr"
                value={recoveryKeyInput}
                onChange={(e) => setRecoveryKeyInput(e.target.value)}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full px-3.5 py-2 font-mono text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
              {category === "backup_codes" && (
                <p className="text-xs text-slate-500 mt-1">{t.vault.backupCodesHint}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.vault.notesLabel}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.vault.notesPlaceholder}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {saving ? t.vault.saving : t.vault.encryptAndSave}
            </button>
          </form>
        </section>

        {/* Encrypted Items List */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t.vault.savedItemsTitle} ({items.length})
          </h2>

          {items.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-slate-500 text-sm">
              {t.vault.emptyVault}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {items.map((item) => {
                const isVisible = !!visibleKeys[item.id];
                const is2fa =
                  item.category === "backup_codes" &&
                  item.backupCodes &&
                  item.backupCodes.length > 0;
                const remaining = is2fa
                  ? item.backupCodes!.filter((c) => !c.used).length
                  : 0;

                return (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono text-slate-400">
                          {t.vault.categories[item.category]}
                        </span>
                        <h3 className="font-bold text-slate-900 text-base">
                          {item.service}
                        </h3>
                        {item.notes && (
                          <p className="text-xs text-slate-500 mt-0.5">{item.notes}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleKeys((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          className="px-3 py-1 text-xs font-medium bg-white border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          {isVisible ? t.vault.hide : t.vault.reveal}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="text-xs text-red-600 hover:underline cursor-pointer"
                        >
                          {t.vault.delete}
                        </button>
                      </div>
                    </div>

                    {is2fa ? (
                      <div className="space-y-2">
                        <p className="text-xs text-slate-500">
                          {remaining} / {item.backupCodes!.length} {t.vault.remainingCodes}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" dir="ltr">
                          {item.backupCodes!.map((entry, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleToggleBackupCode(item, idx)}
                              className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs cursor-pointer transition ${
                                entry.used
                                  ? "bg-slate-100 border-slate-200 text-slate-400 line-through"
                                  : "bg-slate-50 border-slate-300 text-slate-900 font-semibold hover:bg-slate-100"
                              }`}
                            >
                              {isVisible ? entry.code : "••••-••••"}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <code
                          dir="ltr"
                          className="font-mono text-sm text-slate-800 break-all"
                        >
                          {isVisible ? item.recoveryKey : "••••-••••-••••-••••"}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.recoveryKey)}
                          className="px-3 py-1 text-xs font-medium bg-slate-900 text-white rounded hover:bg-slate-800 cursor-pointer"
                        >
                          {copiedId === item.id ? t.vault.copied : t.vault.copy}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Trusted Contacts Management */}
        <TrustedContactsManager />
      </div>
    </main>
  );
}
