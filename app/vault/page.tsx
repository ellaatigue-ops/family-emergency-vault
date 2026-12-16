"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import {
  BackupCodeEntry,
  computeKeyFingerprint,
  decryptVaultItem,
  EncryptedVaultItemPayload,
  encryptVaultItem,
  generateEmergencyKey,
  generateVaultDEK,
  normalizeEmergencyKey,
  unwrapDEKWithSecret,
  VaultItemPlaintext,
  wrapDEKWithSecret,
  WrappedKeyBundle,
} from "@/lib/crypto";
import { useAutoLock } from "@/hooks/useAutoLock";
import { useLanguage } from "@/components/LanguageProvider";
import { EXTRA_I18N } from "@/lib/i18n-extra";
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

function getPasswordStrength(pw: string): 0 | 1 | 2 | 3 {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw) && /\d/.test(pw)) score++;
  if (pw.length >= 14 || /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(3, Math.max(1, score)) as 1 | 2 | 3;
}

export default function VaultPage() {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const extra = EXTRA_I18N[locale];

  // Auth & key-bundle state
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [keyBundle, setKeyBundle] = useState<KeyBundleRow | null>(null);

  // In-memory DEK only (never persisted)
  const dekRef = useRef<CryptoKey | null>(null);
  const clipboardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lock / Unlock / Recovery state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockMode, setUnlockMode] = useState<"password" | "recover">("password");
  const [masterPassword, setMasterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showMasterPw, setShowMasterPw] = useState(false);
  const [paperKeyInput, setPaperKeyInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [autoLockNotice, setAutoLockNotice] = useState(false);

  // Freshly generated/rotated Emergency Key
  const [freshEmergencyKey, setFreshEmergencyKey] = useState<string | null>(null);
  const [freshKeyBannerType, setFreshKeyBannerType] = useState<"setup" | "rotated">("setup");

  // Vault items + search/filter
  const [items, setItems] = useState<DecryptedVaultItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<"all" | VaultCategory>("all");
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
      setErrorMsg(getErrorMessage(err, "Failed to inspect vault state."));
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
    setPaperKeyInput("");
    setItems([]);
    setVisibleKeys({});
    setIsUnlocked(false);
    setFreshEmergencyKey(null);
    setSuccessBanner(null);
    setErrorMsg(null);
    setAutoLockNotice(isAuto);
  }, []);

  const handleAutoLock = useCallback(() => {
    handleLock(true);
  }, [handleLock]);

  useAutoLock(isUnlocked, handleAutoLock);

  const decryptOwnerItems = async (dek: CryptoKey, ownerId: string) => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("vault_items")
      .select("id, category, encrypted_payload, created_at")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const decryptedList: DecryptedVaultItem[] = [];
    for (const row of data || []) {
      const plain = await decryptVaultItem<VaultItemPlaintext>(
        dek,
        ownerId,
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
    return decryptedList;
  };

  // First-time Vault Initialization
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

      if (error) {
        if (error.code === "23505") {
          await loadAccountBundle();
          return;
        }
        throw error;
      }
      if (!data) throw new Error("Empty response while creating vault key bundle.");

      dekRef.current = dek;
      setKeyBundle(data as KeyBundleRow);
      setFreshEmergencyKey(emergencyKey);
      setFreshKeyBannerType("setup");
      setMasterPassword("");
      setConfirmPassword("");
      setItems([]);
      setIsUnlocked(true);
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, "Failed to initialize vault."));
    } finally {
      setBusy(false);
    }
  };

  // Unlock existing vault via Master Password
  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setAutoLockNotice(false);

    if (!userId || !keyBundle) return;

    setBusy(true);
    try {
      const dek = await unwrapDEKWithSecret(
        keyBundle.master_wrapped_dek,
        masterPassword,
        true
      );
      const decryptedList = await decryptOwnerItems(dek, userId);

      dekRef.current = dek;
      setItems(decryptedList);
      setMasterPassword("");
      setIsUnlocked(true);
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, "Invalid Master Password."));
    } finally {
      setBusy(false);
    }
  };

  // Recover Vault with Printed Emergency Key & Reset Master Password (Dual-Wrapped DEK)
  const handleRecoverWithPaperKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setAutoLockNotice(false);

    if (!userId || !keyBundle) return;
    if (masterPassword.length < 10 || masterPassword !== confirmPassword) {
      setErrorMsg(t.vault.setupMismatch);
      return;
    }

    const cleanEmergencyKey = normalizeEmergencyKey(paperKeyInput);
    if (!cleanEmergencyKey) return;

    setBusy(true);
    try {
      // 1. Unwrap DEK locally using printed Emergency Key
      const dek = await unwrapDEKWithSecret(
        keyBundle.emergency_wrapped_dek,
        cleanEmergencyKey,
        true
      );

      // 2. Re-wrap the SAME DEK with the new Master Password (zero item re-encryption!)
      const newMasterWrapped = await wrapDEKWithSecret(dek, masterPassword);

      const supabase = getSupabaseClient();
      const { data: updatedBundle, error: updateErr } = await supabase
        .from("vault_key_bundles")
        .update({
          master_wrapped_dek: newMasterWrapped,
          updated_at: new Date().toISOString(),
        })
        .eq("owner_id", userId)
        .select(
          "owner_id, key_version, master_wrapped_dek, emergency_wrapped_dek, emergency_key_fingerprint"
        )
        .single();

      if (updateErr || !updatedBundle) throw updateErr;

      // 3. Decrypt all items immediately
      const decryptedList = await decryptOwnerItems(dek, userId);

      dekRef.current = dek;
      setKeyBundle(updatedBundle as KeyBundleRow);
      setItems(decryptedList);
      setMasterPassword("");
      setConfirmPassword("");
      setPaperKeyInput("");
      setSuccessBanner(extra.recovery.recoverSuccess);
      setIsUnlocked(true);
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, t.emergency.invalidKeyError));
    } finally {
      setBusy(false);
    }
  };

  // Rotate Paper Emergency Key without re-encrypting items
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

  // Add encrypted item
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

  // Batch-encrypt locally imported drafts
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

  // Toggle 2FA backup code used status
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

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    if (clipboardTimerRef.current) clearTimeout(clipboardTimerRef.current);
    clipboardTimerRef.current = setTimeout(async () => {
      try {
        await navigator.clipboard.writeText("");
      } catch {
        // Ignore if unfocused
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

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterCategory !== "all" && item.category !== filterCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.service.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, filterCategory]);

  const strength = getPasswordStrength(masterPassword);

  if (checkingAuth) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <p className="text-sm text-slate-400">Loading vault...</p>
      </main>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111824] border border-white/10 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <h1 className="text-xl font-bold text-white">{t.vault.headerTitle}</h1>
          <p className="text-sm text-slate-400">{t.login.missingConfig}</p>
          <Link
            href="/emergency-kit"
            className="inline-block px-5 py-2.5 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl"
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
        <div className="max-w-md w-full bg-[#111824] border border-white/10 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <h1 className="text-xl font-bold text-white">{t.vault.unlockTitle}</h1>
          <p className="text-sm text-slate-400">{t.vault.needLogin}</p>
          <Link
            href="/login"
            className="inline-block px-6 py-2.5 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white"
          >
            {t.nav.signIn}
          </Link>
        </div>
      </main>
    );
  }

  // First-time Vault Setup
  if (!keyBundle && !isUnlocked) {
    return (
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-[#111824] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div>
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
              DEK v2 · PBKDF2 600k
            </span>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              {t.vault.setupTitle}
            </h1>
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
              {t.vault.setupDesc}
            </p>
          </div>

          <form onSubmit={handleInitializeVault} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.vault.masterPasswordLabel}
              </label>
              <div className="relative">
                <input
                  type={showMasterPw ? "text" : "password"}
                  required
                  minLength={10}
                  dir="ltr"
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2.5 pe-16 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
                <button
                  type="button"
                  onClick={() => setShowMasterPw((v) => !v)}
                  className="absolute inset-y-0 end-2 px-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                >
                  {showMasterPw ? extra.auth.hidePassword : extra.auth.showPassword}
                </button>
              </div>
              {/* Strength meter */}
              {masterPassword.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 grid grid-cols-3 gap-1 h-1.5">
                    <span className={`rounded-full ${strength >= 1 ? (strength === 1 ? "bg-red-500" : strength === 2 ? "bg-amber-400" : "bg-emerald-400") : "bg-white/10"}`} />
                    <span className={`rounded-full ${strength >= 2 ? (strength === 2 ? "bg-amber-400" : "bg-emerald-400") : "bg-white/10"}`} />
                    <span className={`rounded-full ${strength >= 3 ? "bg-emerald-400" : "bg-white/10"}`} />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {strength === 1
                      ? extra.recovery.strengthWeak
                      : strength === 2
                        ? extra.recovery.strengthFair
                        : extra.recovery.strengthStrong}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.vault.setupConfirmLabel}
              </label>
              <input
                type={showMasterPw ? "text" : "password"}
                required
                minLength={10}
                dir="ltr"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            {errorMsg && (
              <p className="text-xs sm:text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 px-4 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white disabled:opacity-60 cursor-pointer"
            >
              {busy ? t.vault.unlocking : t.vault.setupButton}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // Locked Screen (with Emergency Kit Recovery Tab!)
  if (!isUnlocked) {
    return (
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-[#111824] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-white">
              {t.vault.unlockTitle}
            </h1>
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
              {unlockMode === "password"
                ? t.vault.unlockDesc
                : extra.recovery.recoverDesc}
            </p>
          </div>

          {/* Unlock vs Paper Key Recovery Switch */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0F17] border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setUnlockMode("password");
                setErrorMsg(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                unlockMode === "password"
                  ? "bg-slate-50 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {extra.recovery.unlockTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setUnlockMode("recover");
                setErrorMsg(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                unlockMode === "recover"
                  ? "bg-slate-50 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {extra.recovery.recoverTab}
            </button>
          </div>

          {autoLockNotice && (
            <p className="text-xs sm:text-sm text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
              {t.vault.autoLockNotice}
            </p>
          )}

          {unlockMode === "password" ? (
            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.vault.masterPasswordLabel}
                </label>
                <div className="relative">
                  <input
                    type={showMasterPw ? "text" : "password"}
                    required
                    dir="ltr"
                    value={masterPassword}
                    onChange={(e) => setMasterPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2.5 pe-16 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMasterPw((v) => !v)}
                    className="absolute inset-y-0 end-2 px-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showMasterPw ? extra.auth.hidePassword : extra.auth.showPassword}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs sm:text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 px-4 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white disabled:opacity-60 cursor-pointer"
              >
                {busy ? t.vault.unlocking : t.vault.unlockButton}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRecoverWithPaperKey} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {extra.recovery.emergencyKeyLabel}
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={paperKeyInput}
                  onChange={(e) => setPaperKeyInput(e.target.value)}
                  placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
                  className="w-full px-4 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl font-mono text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {extra.recovery.newMasterPassLabel}
                </label>
                <input
                  type={showMasterPw ? "text" : "password"}
                  required
                  minLength={10}
                  dir="ltr"
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {extra.recovery.confirmNewMasterPassLabel}
                </label>
                <input
                  type={showMasterPw ? "text" : "password"}
                  required
                  minLength={10}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>

              {errorMsg && (
                <p className="text-xs sm:text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 px-4 bg-emerald-500 text-slate-950 text-sm font-bold rounded-xl hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
              >
                {busy ? extra.recovery.recovering : extra.recovery.recoverButton}
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  // Unlocked Vault Dashboard
  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Vault Status Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 bg-[#111824] p-5 rounded-2xl border border-white/10 shadow-lg">
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              {t.vault.headerTitle}
            </h1>
            <p className="text-xs text-emerald-400 font-medium mt-1 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {t.vault.headerStatus}
              </span>
              {keyBundle?.emergency_key_fingerprint && (
                <span
                  dir="ltr"
                  className="text-slate-400 font-mono bg-white/5 px-2 py-0.5 rounded"
                >
                  Kit FP: {keyBundle.emergency_key_fingerprint}
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRotateEmergencyKey}
              disabled={busy}
              className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-[#172030] border border-white/10 rounded-lg hover:bg-[#1E2A3F] cursor-pointer"
            >
              {t.vault.rotateKey}
            </button>
            <button
              type="button"
              onClick={() => handleLock(false)}
              className="px-4 py-2 text-xs font-semibold text-white bg-red-600/90 rounded-lg hover:bg-red-600 cursor-pointer"
            >
              {t.vault.lockVault}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
            >
              {t.vault.signOut}
            </button>
          </div>
        </header>

        {successBanner && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-sm">
            {successBanner}
          </div>
        )}

        {/* One-time Fresh Emergency Key Banner */}
        {freshEmergencyKey && (
          <section className="bg-amber-500/10 border border-amber-400/40 rounded-2xl p-5 space-y-3">
            <p className="text-sm font-semibold text-amber-200">
              {freshKeyBannerType === "setup"
                ? t.vault.setupSuccessBanner
                : t.vault.rotatedBanner}
            </p>
            <div
              dir="ltr"
              className="font-mono text-base font-bold bg-[#0B0F17] border border-amber-400/30 rounded-xl px-4 py-3 text-center select-all text-amber-100 tracking-wider"
            >
              {freshEmergencyKey}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openKitWithFreshKey}
                className="px-4 py-2 bg-slate-50 text-slate-950 text-xs font-bold rounded-lg hover:bg-white cursor-pointer"
              >
                {t.vault.openKitAfterSetup}
              </button>
              <button
                type="button"
                onClick={() => setFreshEmergencyKey(null)}
                className="px-4 py-2 bg-white/5 border border-white/15 text-amber-100 text-xs font-semibold rounded-lg hover:bg-white/10 cursor-pointer"
              >
                {t.vault.dismiss}
              </button>
            </div>
          </section>
        )}

        {errorMsg && (
          <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            {errorMsg}
          </div>
        )}

        {/* Local File Importer */}
        <LocalVaultImporter onImportSelected={handleImportSelected} />

        {/* Add Recovery Item Form */}
        <section className="bg-[#111824] p-6 rounded-2xl border border-white/10">
          <h2 className="text-base font-bold text-white mb-4">
            {t.vault.addItemTitle}
          </h2>
          <form onSubmit={handleAddItem} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.vault.serviceLabel}
                </label>
                <input
                  type="text"
                  required
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder={t.vault.servicePlaceholder}
                  className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.vault.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VaultCategory)}
                  className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                >
                  <option value="recovery_key">{t.vault.categories.recovery_key}</option>
                  <option value="backup_codes">{t.vault.categories.backup_codes}</option>
                  <option value="seed_phrase">{t.vault.categories.seed_phrase}</option>
                  <option value="account_map">{t.vault.categories.account_map}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.vault.secretLabel}
              </label>
              <textarea
                required
                rows={2}
                dir="ltr"
                value={recoveryKeyInput}
                onChange={(e) => setRecoveryKeyInput(e.target.value)}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
              {category === "backup_codes" && (
                <p className="text-xs text-slate-400 mt-1">{t.vault.backupCodesHint}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.vault.notesLabel}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.vault.notesPlaceholder}
                className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white disabled:opacity-60 cursor-pointer"
            >
              {saving ? t.vault.saving : t.vault.encryptAndSave}
            </button>
          </form>
        </section>

        {/* Encrypted Items List with Search & Filter */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">
              {t.vault.savedItemsTitle} ({filteredItems.length})
            </h2>

            {items.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={extra.recovery.searchPlaceholder}
                  className="flex-1 sm:w-56 px-3.5 py-1.5 bg-[#111824] border border-white/15 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
                <select
                  value={filterCategory}
                  onChange={(e) =>
                    setFilterCategory(e.target.value as "all" | VaultCategory)
                  }
                  className="px-3 py-1.5 bg-[#111824] border border-white/15 rounded-lg text-xs text-slate-200"
                >
                  <option value="all">{extra.recovery.allCategories}</option>
                  <option value="recovery_key">{t.vault.categories.recovery_key}</option>
                  <option value="backup_codes">{t.vault.categories.backup_codes}</option>
                  <option value="seed_phrase">{t.vault.categories.seed_phrase}</option>
                  <option value="account_map">{t.vault.categories.account_map}</option>
                </select>
              </div>
            )}
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-[#111824] border border-dashed border-white/15 rounded-2xl p-10 text-center text-slate-400 text-sm">
              {t.vault.emptyVault}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredItems.map((item) => {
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
                    className="bg-[#111824] border border-white/10 rounded-2xl p-5 space-y-3 hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-mono text-emerald-400/90">
                          {t.vault.categories[item.category]}
                        </span>
                        <h3 className="font-bold text-white text-base">
                          {item.service}
                        </h3>
                        {item.notes && (
                          <p className="text-xs text-slate-400 mt-0.5">{item.notes}</p>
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
                          className="px-3 py-1.5 text-xs font-medium bg-[#172030] text-slate-200 border border-white/10 rounded-lg hover:bg-[#1E2A3F] cursor-pointer"
                        >
                          {isVisible ? t.vault.hide : t.vault.reveal}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="text-xs text-red-400 hover:text-red-300 cursor-pointer px-1"
                        >
                          {t.vault.delete}
                        </button>
                      </div>
                    </div>

                    {is2fa ? (
                      <div className="space-y-2">
                        <p className="text-xs text-slate-400">
                          {remaining} / {item.backupCodes!.length} {t.vault.remainingCodes}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" dir="ltr">
                          {item.backupCodes!.map((entry, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleToggleBackupCode(item, idx)}
                              className={`px-2.5 py-2 rounded-lg border font-mono text-xs cursor-pointer transition ${
                                entry.used
                                  ? "bg-[#0B0F17] border-white/5 text-slate-500 line-through"
                                  : "bg-[#172030] border-white/15 text-slate-100 font-semibold hover:border-emerald-400/40"
                              }`}
                            >
                              {isVisible ? entry.code : "••••-••••"}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0B0F17] border border-white/10 rounded-xl p-3">
                        <code
                          dir="ltr"
                          className="font-mono text-sm text-slate-100 break-all"
                        >
                          {isVisible ? item.recoveryKey : "••••-••••-••••-••••"}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.recoveryKey)}
                          className="px-3.5 py-1.5 text-xs font-semibold bg-slate-50 text-slate-950 rounded-lg hover:bg-white cursor-pointer"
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
