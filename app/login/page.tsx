"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { EXTRA_I18N } from "@/lib/i18n-extra";

export default function LoginPage() {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const extra = EXTRA_I18N[locale];

  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(t.login.missingConfig);
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseClient();
      const normalizedEmail = email.trim().toLowerCase();

      if (mode === "forgot") {
        const redirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/reset-password`
            : undefined;

        const { error } = await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          { redirectTo }
        );
        if (error) throw error;
        setSuccessMsg(extra.auth.resetSentMsg);
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw new Error(t.login.invalidCreds);
        router.push("/vault");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
        });
        if (error) throw error;

        if (data.session) {
          router.push("/vault");
          router.refresh();
        } else {
          setSuccessMsg(t.login.confirmEmailMsg);
          setMode("login");
        }
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unexpected error. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-[#111824] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            {mode === "forgot"
              ? extra.auth.forgotTitle
              : mode === "login"
                ? t.login.loginTitle
                : t.login.signupTitle}
          </h1>
          <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
            {mode === "forgot"
              ? extra.auth.forgotSubtitle
              : mode === "login"
                ? t.login.loginSubtitle
                : t.login.signupSubtitle}
          </p>
        </div>

        {mode !== "forgot" && (
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0F17] border border-white/10 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition cursor-pointer ${
                mode === "login"
                  ? "bg-slate-50 text-slate-950 shadow-xs"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.login.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition cursor-pointer ${
                mode === "signup"
                  ? "bg-slate-50 text-slate-950 shadow-xs"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.login.signupTab}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.login.emailLabel}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          {mode !== "forgot" && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  {t.login.passwordLabel}
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    {extra.auth.forgotPassword}
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pe-16 bg-[#0B0F17] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 end-2 px-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? extra.auth.hidePassword : extra.auth.showPassword}
                </button>
              </div>
              {mode === "signup" && (
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  {t.login.signupPasswordNote}
                </p>
              )}
            </div>
          )}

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
            {loading
              ? t.login.processing
              : mode === "forgot"
                ? extra.auth.sendResetLink
                : mode === "login"
                  ? t.login.submitLogin
                  : t.login.submitSignup}
          </button>

          {mode === "forgot" && (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="w-full py-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
            >
              {extra.auth.backToLogin}
            </button>
          )}
        </form>
      </div>
    </main>
  );
}
