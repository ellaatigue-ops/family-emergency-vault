"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, Locale } from "@/lib/i18n";
import { EXTRA_I18N } from "@/lib/i18n-extra";
import { useLanguage } from "@/components/LanguageProvider";

export default function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const extra = EXTRA_I18N[locale];
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
      pathname === href
        ? "text-white bg-white/10"
        : "text-slate-300 hover:text-white hover:bg-white/5"
    }`;

  return (
    <header className="print:hidden sticky top-0 z-40 bg-[#0B0F17]/85 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
            <svg
              className="w-4.5 h-4.5"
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
          <div className="leading-tight">
            <span className="font-bold text-sm sm:text-base tracking-tight text-slate-50 block">
              {t.appName}
            </span>
            <span className="hidden sm:block text-[11px] font-mono text-emerald-400/90">
              AES-256 · Zero-Knowledge
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          <Link href="/emergency-kit" className={navLinkClass("/emergency-kit")}>
            {t.nav.emergencyKit}
          </Link>
          <Link href="/emergency" className={navLinkClass("/emergency")}>
            {t.nav.familyPortal}
          </Link>
          <Link href="/vault" className={navLinkClass("/vault")}>
            {t.nav.vault}
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="global-lang-select">
            Language
          </label>
          <select
            id="global-lang-select"
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="text-xs font-semibold text-slate-200 bg-[#151D2B] border border-white/15 rounded-lg px-2.5 py-2 cursor-pointer hover:border-white/25 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
          >
            {(Object.keys(LOCALES) as Locale[]).map((code) => (
              <option key={code} value={code} className="bg-[#111824] text-slate-100">
                {LOCALES[code].short} · {LOCALES[code].label}
              </option>
            ))}
          </select>

          <Link
            href="/login"
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-slate-950 bg-slate-50 rounded-lg hover:bg-white transition-colors shadow-xs"
          >
            {t.nav.signIn}
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label={extra.recovery.menuLabel}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/15 bg-[#151D2B] text-slate-200 hover:text-white cursor-pointer"
          >
            {mobileOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0F1520] px-4 py-3 space-y-1.5">
          <Link
            href="/vault"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            {t.nav.vault}
          </Link>
          <Link
            href="/emergency-kit"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            {t.nav.emergencyKit}
          </Link>
          <Link
            href="/emergency"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            {t.nav.familyPortal}
          </Link>
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="block text-center mt-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-950 bg-slate-50 hover:bg-white"
          >
            {t.nav.signIn}
          </Link>
        </div>
      )}
    </header>
  );
}
