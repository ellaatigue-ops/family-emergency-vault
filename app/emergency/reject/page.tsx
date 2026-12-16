"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

function RejectConfirmationContent() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const requestId = searchParams.get("id");
  const exp = searchParams.get("exp");
  const token = searchParams.get("token");

  const [status, setStatus] = useState<
    "ready" | "submitting" | "success" | "already_handled" | "invalid"
  >(requestId && exp && token ? "ready" : "invalid");

  const handleConfirmReject = async () => {
    if (!requestId || !exp || !token) {
      setStatus("invalid");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/emergency/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, exp: Number(exp), token }),
      });

      if (res.ok) {
        setStatus("success");
      } else if (res.status === 409) {
        setStatus("already_handled");
      } else {
        setStatus("invalid");
      }
    } catch {
      setStatus("invalid");
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4 py-12">
      <div className="max-w-md w-full bg-[#111824] border border-white/10 rounded-2xl p-8 shadow-2xl space-y-5 text-center">
        {status === "ready" || status === "submitting" ? (
          <>
            <h1 className="text-xl font-extrabold text-white">
              {t.reject.title}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t.reject.subtitle}
            </p>
            <button
              type="button"
              disabled={status === "submitting"}
              onClick={handleConfirmReject}
              className="w-full py-3 px-4 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-500 disabled:opacity-60 cursor-pointer"
            >
              {status === "submitting"
                ? t.reject.confirming
                : t.reject.confirmButton}
            </button>
          </>
        ) : status === "success" ? (
          <>
            <h1 className="text-xl font-extrabold text-emerald-400">
              {t.reject.successTitle}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t.reject.successDesc}
            </p>
            <Link
              href="/vault"
              className="inline-block px-5 py-2.5 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl"
            >
              {t.nav.vault}
            </Link>
          </>
        ) : status === "already_handled" ? (
          <>
            <h1 className="text-xl font-extrabold text-white">
              {t.reject.alreadyHandledTitle}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t.reject.alreadyHandledDesc}
            </p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl"
            >
              {t.reject.backHome}
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-xl font-extrabold text-red-400">
              {t.reject.invalidTitle}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t.reject.invalidDesc}
            </p>
            <Link
              href="/login"
              className="inline-block px-5 py-2.5 bg-slate-50 text-slate-950 text-sm font-semibold rounded-xl"
            >
              {t.nav.signIn}
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function EmergencyRejectPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 flex items-center justify-center p-4">
          <p className="text-sm text-slate-400">...</p>
        </main>
      }
    >
      <RejectConfirmationContent />
    </Suspense>
  );
}
