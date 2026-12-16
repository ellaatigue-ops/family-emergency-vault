"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { EXTRA_I18N } from "@/lib/i18n-extra";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const extra = EXTRA_I18N[locale];

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(t.login.missingConfig);
      return;
    }

    if (password.length < 8 || password !== confirm) {
      setErrorMsg(extra.auth.passwordMismatch);
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setSuccessMsg(extra.auth.passwordUpdatedMsg);
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-[#111824] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            {extra.auth.resetPageTitle}
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            {extra.auth.resetPageSubtitle}
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {extra.auth.newPasswordLabel}
            </label>
            <div
              dir="ltr"
              className="flex items-center bg-[#0B0F17] border border-white/15 rounded-xl focus-within:ring-2 focus-within:ring-emerald-500/60"
            >
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="flex-1 min-w-0 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="shrink-0 px-3 py-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? extra.auth.hidePassword : extra.auth.showPassword}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {extra.auth.confirmNewPasswordLabel}
            </label>
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              dir="ltr"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs sm:text-sm">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm">
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white disabled:opacity-60 cursor-pointer transition-colors"
          >
            {loading ? t.login.processing : extra.auth.updatePasswordBtn}
          </button>

          <div className="text-center pt-1">
            <Link
              href="/login"
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              {extra.auth.backToLogin}
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
