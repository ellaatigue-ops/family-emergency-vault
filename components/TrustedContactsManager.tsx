"use client";

import React, { useEffect, useState, useCallback } from "react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";

interface TrustedContact {
  id: string;
  contact_name: string;
  contact_email: string;
  wait_period_days: number;
  created_at: string;
}

export default function TrustedContactsManager() {
  const { t } = useLanguage();
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [waitDays, setWaitDays] = useState<number>(7);

  const fetchContacts = useCallback(async () => {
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
      if (!user) return;

      const { data, error } = await supabase
        .from("trusted_contacts")
        .select("id, contact_name, contact_email, wait_period_days, created_at")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setContacts(data || []);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load trusted contacts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) return;

    setSaving(true);
    setErrorMsg(null);
    try {
      const supabase = getSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error(t.vault.needLogin);

      const normalizedEmail = contactEmail.trim().toLowerCase();
      if (user.email?.toLowerCase() === normalizedEmail) {
        throw new Error(t.contacts.selfEmailError);
      }

      const { data, error } = await supabase
        .from("trusted_contacts")
        .insert({
          owner_id: user.id,
          contact_name: contactName.trim(),
          contact_email: normalizedEmail,
          wait_period_days: waitDays,
        })
        .select("id, contact_name, contact_email, wait_period_days, created_at")
        .single();

      if (error) {
        if (error.code === "23505") throw new Error(t.contacts.duplicateError);
        throw error;
      }

      if (data) {
        setContacts((prev) => [data, ...prev]);
        setContactName("");
        setContactEmail("");
        setWaitDays(7);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to add contact.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm(t.contacts.removeConfirm)) return;
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("trusted_contacts").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <section className="bg-[#111824] p-6 rounded-2xl border border-white/10 space-y-5">
      <div>
        <h2 className="text-base font-bold text-white">{t.contacts.title}</h2>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          {t.contacts.subtitle}
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleAddContact} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.contacts.nameLabel}
            </label>
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={t.contacts.namePlaceholder}
              className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.contacts.emailLabel}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="family@example.com"
              className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.contacts.waitLabel}
            </label>
            <select
              value={waitDays}
              onChange={(e) => setWaitDays(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              {[1, 3, 7, 14, 30].map((d) => (
                <option key={d} value={d}>
                  {t.contacts.dayOptions[d]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white disabled:opacity-60 cursor-pointer"
        >
          {saving ? t.contacts.adding : t.contacts.addButton}
        </button>
      </form>

      <div className="pt-4 border-t border-white/10">
        {loading ? (
          <p className="text-xs text-slate-400">{t.contacts.loading}</p>
        ) : contacts.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-5 bg-[#0B0F17] rounded-xl border border-dashed border-white/10">
            {t.contacts.empty}
          </p>
        ) : (
          <ul className="divide-y divide-white/8">
            {contacts.map((contact) => (
              <li
                key={contact.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-white text-sm">
                    {contact.contact_name}
                  </p>
                  <p className="text-xs text-slate-400" dir="ltr">
                    {contact.contact_email}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="px-2.5 py-1 text-xs font-mono font-medium bg-white/8 text-slate-200 rounded-md">
                    {contact.wait_period_days} {t.contacts.daysSuffix}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteContact(contact.id)}
                    className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    {t.contacts.remove}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
