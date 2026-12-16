"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, Locale } from "@/lib/i18n";
import { useLanguage } from "@/components/LanguageProvider";

export default function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      pathname === href
        ? "text-slate-950 font-semibold"
        : "text-slate-600 hover:text-slate-950"
    }`;

  return (
    <header className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs group-hover:bg-slate-800 transition-colors">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3l7 4v5c0 5-3.5 8.5-7 9.5C8.5 20.5 5 17 5 12V7l7-4z"
              />
              <circle cx="12" cy="11" r="1.8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 13v2.5" />
            </svg>
          </span>
          <span className="font-bold text-base tracking-tight text-slate-900">
            {t.appName}
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-3 sm:gap-5">
          <Link href="/emergency-kit" className={navLinkClass("/emergency-kit")}>
            {t.nav.emergencyKit}
          </Link>
          <Link href="/emergency" className={navLinkClass("/emergency")}>
            {t.nav.familyPortal}
          </Link>
          <Link href="/vault" className={navLinkClass("/vault")}>
            {t.nav.vault}
          </Link>

          <label className="sr-only" htmlFor="global-lang-select">
            Language
          </label>
          <select
            id="global-lang-select"
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-slate-200/70 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            {(Object.keys(LOCALES) as Locale[]).map((code) => (
              <option key={code} value={code}>
                {LOCALES[code].label} ({LOCALES[code].short})
              </option>
            ))}
          </select>

          <Link
            href="/login"
            className="px-3.5 py-1.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
          >
            {t.nav.signIn}
          </Link>
        </nav>
      </div>
    </header>
  );
}
