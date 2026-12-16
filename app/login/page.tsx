"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { useLanguage } from "@/components/LanguageProvider";
import { EXTRA_I18N } from "@/lib/i18n-extra";
import { LEGAL_I18N } from "@/lib/legal-i18n";

export default function LoginPage() {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const extra = EXTRA_I18N[locale];
  const legal = LEGAL_I18N[locale];

  const [mode, setMode] = useState<"login" | "signup" | "forgot" | "verify_email">(
    "login"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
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

    if (mode === "signup" && !acceptedLegal) {
      setErrorMsg(legal.signupConsent.requiredError);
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
        if (error) {
          throw new Error(getErrorMessage(error, t.login.invalidCreds));
        }
        router.push("/vault");
        router.refresh();
      } else {
        const emailRedirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/vault`
            : undefined;

        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo,
            data: {
              legal_accepted_at: new Date().toISOString(),
              legal_version: "1.0",
            },
          },
        });
        if (error) throw error;

        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setErrorMsg(extra.auth.alreadyRegisteredMsg);
          return;
        }

        if (data.session) {
          router.push("/vault");
          router.refresh();
        } else {
          setPassword("");
          setMode("verify_email");
        }
      }
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, "Unexpected error. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) return;
    setResending(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const supabase = getSupabaseClient();
      const emailRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/vault`
          : undefined;
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo },
      });
      if (error) throw error;
      setSuccessMsg(extra.auth.resendSuccess);
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, "Could not resend confirmation email."));
    } finally {
      setResending(false);
    }
  };

  // Dedicated Check-Your-Email Verification View
  if (mode === "verify_email") {
    return (
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-[#111824] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {extra.auth.verifyEmailTitle}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {extra.auth.verifyEmailDesc}
            </p>
            <p
              dir="ltr"
              className="inline-block font-mono text-xs sm:text-sm text-emerald-300 bg-[#0B0F17] border border-white/10 px-3 py-1.5 rounded-lg"
            >
              {email.trim().toLowerCase()}
            </p>
          </div>

          <p className="text-xs text-slate-400">{extra.auth.verifyEmailHint}</p>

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

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={resending}
              onClick={handleResendConfirmation}
              className="w-full py-2.5 px-4 bg-[#172030] border border-white/15 text-slate-100 text-sm font-semibold rounded-xl hover:bg-[#1E2A3F] disabled:opacity-60 cursor-pointer"
            >
              {resending ? extra.auth.resendingEmail : extra.auth.resendEmailBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="w-full py-2.5 px-4 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white cursor-pointer"
            >
              {extra.auth.alreadyConfirmedBtn}
            </button>
          </div>
        </div>
      </main>
    );
  }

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
                setAcceptedLegal(false);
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
              {mode === "signup" && (
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  {t.login.signupPasswordNote}
                </p>
              )}
            </div>
          )}

          {/* Mandatory Unchecked Legal Consent Checkbox on Sign Up */}
          {mode === "signup" && (
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#0B0F17] border border-white/10 text-xs text-slate-300 leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedLegal}
                onChange={(e) => setAcceptedLegal(e.target.checked)}
                required
                className="mt-0.5 shrink-0 accent-emerald-400"
              />
              <span>
                {legal.signupConsent.prefix}
                <Link
                  href="/terms"
                  target="_blank"
                  className="text-emerald-400 underline hover:text-emerald-300"
                >
                  {legal.signupConsent.termsLink}
                </Link>
                {legal.signupConsent.andWord}
                <Link
                  href="/privacy"
                  target="_blank"
                  className="text-emerald-400 underline hover:text-emerald-300"
                >
                  {legal.signupConsent.privacyLink}
                </Link>
                {legal.signupConsent.suffix}
              </span>
            </label>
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
            disabled={loading || (mode === "signup" && !acceptedLegal)}
            className="w-full py-3 px-4 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl hover:bg-white disabled:opacity-50 cursor-pointer transition-colors"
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
