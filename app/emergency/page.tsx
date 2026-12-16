"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  decryptVaultItem,
  EncryptedVaultItemPayload,
  normalizeEmergencyKey,
  unwrapDEKWithSecret,
  VaultItemPlaintext,
  WrappedKeyBundle,
} from "@/lib/crypto";
import { useLanguage } from "@/components/LanguageProvider";

interface TrustedDesignation {
  id: string;
  owner_id: string;
  contact_name: string;
  contact_email: string;
  wait_period_days: number;
}

interface EmergencyRequestRow {
  id: string;
  owner_id: string;
  trusted_contact_id: string;
  status: "pending" | "approved" | "rejected" | "revoked";
  requested_at: string;
  expires_at: string;
}

interface DecryptedEmergencyItem extends VaultItemPlaintext {
  id: string;
  category: string;
}

export default function EmergencyAccessPage() {
  const { t, meta } = useLanguage();

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [designations, setDesignations] = useState<TrustedDesignation[]>([]);
  const [requests, setRequests] = useState<EmergencyRequestRow[]>([]);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [emergencyKeyInput, setEmergencyKeyInput] = useState("");
  const [activeOwnerId, setActiveOwnerId] = useState<string | null>(null);
  const [decryptedItems, setDecryptedItems] = useState<DecryptedEmergencyItem[]>([]);
  const [decrypting, setDecrypting] = useState(false);

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const supabase = getSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || !user.email) {
        setUserEmail(null);
        return;
      }

      setUserEmail(user.email);

      const [{ data: contactsData, error: contactsErr }, { data: reqData, error: reqErr }] =
        await Promise.all([
          supabase
            .from("trusted_contacts")
            .select("id, owner_id, contact_name, contact_email, wait_period_days"),
          supabase
            .from("emergency_requests")
            .select("id, owner_id, trusted_contact_id, status, requested_at, expires_at")
            .order("requested_at", { ascending: false }),
        ]);

      if (contactsErr) throw contactsErr;
      if (reqErr) throw reqErr;

      setDesignations(contactsData || []);
      setRequests(reqData || []);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load emergency access data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRequestAccess = async (designation: TrustedDesignation) => {
    if (!userEmail) return;
    if (!window.confirm(t.emergency.confirmRequest)) return;

    setSubmittingId(designation.id);
    setErrorMsg(null);
    setStatusMessage(null);

    try {
      const supabase = getSupabaseClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Session expired. Please sign in again.");
      }

      const { data: newReq, error: insertErr } = await supabase
        .from("emergency_requests")
        .insert({
          owner_id: designation.owner_id,
          trusted_contact_id: designation.id,
          requester_email: userEmail,
          expires_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertErr || !newReq) throw insertErr;

      const notifyRes = await fetch("/api/emergency/notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ requestId: newReq.id }),
      });

      if (!notifyRes.ok) {
        const body = (await notifyRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || "Request recorded, but failed to send alert email.");
      }

      setStatusMessage(t.emergency.requestSentMsg);
      await loadData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit request.");
    } finally {
      setSubmittingId(null);
    }
  };

  const handleDecryptApprovedVault = async (
    e: React.FormEvent,
    ownerId: string
  ) => {
    e.preventDefault();
    const cleanKey = normalizeEmergencyKey(emergencyKeyInput);
    if (!cleanKey) return;

    setDecrypting(true);
    setErrorMsg(null);

    try {
      const supabase = getSupabaseClient();

      const { data: bundleRows, error: rpcErr } = await supabase.rpc(
        "get_approved_emergency_bundle",
        { p_owner_id: ownerId }
      );

      if (rpcErr || !bundleRows || bundleRows.length === 0) {
        throw new Error(rpcErr?.message || "Approved emergency key bundle not found.");
      }

      const emergencyWrapped = bundleRows[0].emergency_wrapped_dek as WrappedKeyBundle;
      const dek = await unwrapDEKWithSecret(emergencyWrapped, cleanKey, false);

      const { data: itemRows, error: itemsErr } = await supabase
        .from("vault_items")
        .select("id, category, encrypted_payload")
        .eq("owner_id", ownerId);

      if (itemsErr) throw itemsErr;

      const out: DecryptedEmergencyItem[] = [];
      for (const row of itemRows || []) {
        const plain = await decryptVaultItem<VaultItemPlaintext>(
          dek,
          ownerId,
          row.id,
          row.encrypted_payload as EncryptedVaultItemPayload
        );
        out.push({ id: row.id, category: row.category, ...plain });
      }

      setActiveOwnerId(ownerId);
      setDecryptedItems(out);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : t.emergency.invalidKeyError
      );
    } finally {
      setDecrypting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <p className="text-sm text-slate-400">Loading...</p>
      </main>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111824] border border-white/10 rounded-2xl p-8 text-center space-y-3 shadow-2xl">
          <h1 className="text-xl font-bold text-white">{t.emergency.title}</h1>
          <p className="text-sm text-slate-400">{t.login.missingConfig}</p>
        </div>
      </main>
    );
  }

  if (!userEmail) {
    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111824] border border-white/10 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <h1 className="text-xl font-bold text-white">
            {t.emergency.loginRequiredTitle}
          </h1>
          <p className="text-sm text-slate-400">{t.emergency.loginRequiredDesc}</p>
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

  return (
    <main className="flex-1 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="bg-[#111824] p-6 rounded-2xl border border-white/10">
          <h1 className="text-2xl font-extrabold text-white">
            {t.emergency.title}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {t.emergency.signedInAs}:{" "}
            <strong dir="ltr" className="text-slate-100">
              {userEmail}
            </strong>
          </p>
        </header>

        {statusMessage && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
            {statusMessage}
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {errorMsg}
          </div>
        )}

        {designations.length === 0 ? (
          <div className="bg-[#111824] border border-dashed border-white/15 rounded-2xl p-10 text-center text-slate-400 text-sm">
            {t.emergency.noDesignations}
          </div>
        ) : (
          <div className="space-y-4">
            {designations.map((des) => {
              const latestReq = requests.find(
                (r) => r.trusted_contact_id === des.id
              );

              return (
                <section
                  key={des.id}
                  className="bg-[#111824] border border-white/10 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-white text-lg">
                        {t.emergency.vaultLabel}: {des.contact_name}
                      </h2>
                      <p className="text-xs text-slate-400">
                        {t.emergency.waitPeriodLabel}: {des.wait_period_days}{" "}
                        {t.contacts.daysSuffix}
                      </p>
                    </div>

                    {latestReq?.status === "pending" && (
                      <span className="px-3 py-1 text-xs font-bold rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {t.emergency.statusPending}
                      </span>
                    )}
                    {latestReq?.status === "approved" && (
                      <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {t.emergency.statusApproved}
                      </span>
                    )}
                    {latestReq?.status === "rejected" && (
                      <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-500/15 text-red-300 border border-red-500/30">
                        {t.emergency.statusRejected}
                      </span>
                    )}
                    {latestReq?.status === "revoked" && (
                      <span className="px-3 py-1 text-xs font-bold rounded-full bg-white/10 text-slate-300">
                        {t.emergency.statusRevoked}
                      </span>
                    )}
                  </div>

                  {(!latestReq ||
                    latestReq.status === "rejected" ||
                    latestReq.status === "revoked") && (
                    <button
                      type="button"
                      disabled={submittingId === des.id}
                      onClick={() => handleRequestAccess(des)}
                      className="px-5 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-500 disabled:opacity-60 cursor-pointer"
                    >
                      {submittingId === des.id
                        ? t.emergency.submitting
                        : t.emergency.requestButton}
                    </button>
                  )}

                  {latestReq?.status === "pending" && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-sm text-amber-200">
                      {t.emergency.pendingNotice}{" "}
                      <strong className="text-white">
                        {new Date(latestReq.expires_at).toLocaleString(meta.dateLocale, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </strong>
                    </div>
                  )}

                  {latestReq?.status === "approved" && (
                    <form
                      onSubmit={(e) => handleDecryptApprovedVault(e, des.owner_id)}
                      className="space-y-3 pt-3 border-t border-white/10"
                    >
                      <label className="block text-sm font-medium text-slate-200">
                        {t.emergency.enterKeyLabel}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="password"
                          required
                          dir="ltr"
                          value={emergencyKeyInput}
                          onChange={(e) => setEmergencyKeyInput(e.target.value)}
                          placeholder={t.emergency.enterKeyPlaceholder}
                          className="flex-1 min-w-[220px] px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl font-mono text-sm text-white"
                        />
                        <button
                          type="submit"
                          disabled={decrypting}
                          className="px-5 py-2.5 bg-emerald-400 text-slate-950 text-sm font-bold rounded-xl hover:bg-emerald-300 cursor-pointer"
                        >
                          {decrypting
                            ? t.emergency.decrypting
                            : t.emergency.decryptButton}
                        </button>
                      </div>
                    </form>
                  )}

                  {activeOwnerId === des.owner_id && decryptedItems.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-white/10">
                      <h3 className="font-bold text-white text-sm">
                        {t.emergency.decryptedHeading} ({decryptedItems.length}):
                      </h3>
                      {decryptedItems.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#0B0F17] border border-white/10 rounded-xl p-4 space-y-1.5"
                        >
                          <div className="font-bold text-white text-sm">
                            {item.service}
                          </div>
                          {item.backupCodes && item.backupCodes.length > 0 ? (
                            <div className="flex flex-wrap gap-2" dir="ltr">
                              {item.backupCodes.map((c, idx) => (
                                <code
                                  key={idx}
                                  className={`font-mono text-xs px-2 py-1 rounded border ${
                                    c.used
                                      ? "bg-white/5 text-slate-500 line-through border-white/5"
                                      : "bg-[#172030] text-slate-100 border-white/15"
                                  }`}
                                >
                                  {c.code}
                                </code>
                              ))}
                            </div>
                          ) : (
                            <code
                              dir="ltr"
                              className="block font-mono text-xs bg-[#172030] text-slate-100 p-2.5 rounded-lg border border-white/10 break-all"
                            >
                              {item.recoveryKey}
                            </code>
                          )}
                          {item.notes && (
                            <p className="text-xs text-slate-400">{item.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
