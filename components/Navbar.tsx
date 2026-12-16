"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LOCALES, Locale } from "@/lib/i18n";
import { EXTRA_I18N } from "@/lib/i18n-extra";
import { useLanguage } from "@/components/LanguageProvider";
import { useVaultSession } from "@/components/VaultSessionProvider";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, t } = useLanguage();
  const extra = EXTRA_I18N[locale];
  const { userEmail, isUnlocked, lockVault, signOutAndLock } = useVaultSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const isSignedIn = Boolean(userEmail);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
      pathname === href
        ? "text-white bg-white/10"
        : "text-slate-300 hover:text-white hover:bg-white/5"
    }`;

  const handleSignOut = async () => {
    setMobileOpen(false);
    await signOutAndLock();
    router.push("/login");
  };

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
          {!isSignedIn && (
            <Link href="/emergency-kit" className={navLinkClass("/emergency-kit")}>
              {t.nav.emergencyKit}
            </Link>
          )}
          <Link href="/vault" className={navLinkClass("/vault")}>
            {t.nav.vault}
            {isUnlocked && (
              <span className="ms-1.5 inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 align-middle" />
            )}
          </Link>
          <Link href="/emergency" className={navLinkClass("/emergency")}>
            {t.nav.familyPortal}
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Custom React Language Dropdown (guarantees bundled Noto Sans Arabic renders on every OS) */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={langMenuOpen}
              onClick={() => setLangMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 bg-[#151D2B] border border-white/15 rounded-lg px-2.5 py-2 cursor-pointer hover:border-white/25 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              <span>{LOCALES[locale].short}</span>
              <span
                style={{
                  fontFamily:
                    locale === "ar"
                      ? '"Noto Sans Arabic", sans-serif'
                      : undefined,
                }}
                className="hidden xs:inline sm:inline text-slate-300"
              >
                · {LOCALES[locale].label}
              </span>
              <svg
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  langMenuOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                className="absolute end-0 mt-2 w-44 rounded-xl bg-[#111824] border border-white/15 shadow-2xl py-1.5 z-50"
              >
                {(Object.keys(LOCALES) as Locale[]).map((code) => {
                  const active = code === locale;
                  return (
                    <button
                      key={code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setLocale(code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? "bg-emerald-500/15 text-emerald-300 font-semibold"
                          : "text-slate-200 hover:bg-white/8"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-slate-400">
                          {LOCALES[code].short}
                        </span>
                        <span
                          style={{
                            fontFamily:
                              code === "ar"
                                ? '"Noto Sans Arabic", sans-serif'
                                : undefined,
                          }}
                        >
                          {LOCALES[code].label}
                        </span>
                      </span>
                      {active && <span className="text-emerald-400">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isSignedIn ? (
            <div className="hidden sm:flex items-center gap-2">
              {isUnlocked && (
                <button
                  type="button"
                  onClick={() => lockVault(false)}
                  className="px-2.5 py-2 text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg hover:bg-emerald-500/20 cursor-pointer"
                  title={t.vault.lockVault}
                >
                  ● {extra.recovery.lockQuickBtn}
                </button>
              )}
              <span
                dir="ltr"
                className="hidden lg:inline-block max-w-[160px] truncate text-xs font-mono text-slate-300 bg-white/5 border border-white/10 px-2.5 py-2 rounded-lg"
                title={userEmail || ""}
              >
                {userEmail}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-[#151D2B] border border-white/15 rounded-lg hover:bg-[#1E2A3F] cursor-pointer"
              >
                {t.vault.signOut}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-slate-950 bg-slate-50 rounded-lg hover:bg-white transition-colors shadow-xs"
            >
              {t.nav.signIn}
            </Link>
          )}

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
          {isSignedIn && (
            <div className="px-3 py-2 mb-1 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2">
              <span dir="ltr" className="text-xs font-mono text-slate-300 truncate">
                {userEmail}
              </span>
              {isUnlocked && (
                <span className="text-[11px] font-mono text-emerald-400 shrink-0">
                  ● {extra.recovery.vaultUnlockedBadge}
                </span>
              )}
            </div>
          )}

          <Link
            href="/vault"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            {t.nav.vault}
          </Link>
          {!isSignedIn && (
            <Link
              href="/emergency-kit"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              {t.nav.emergencyKit}
            </Link>
          )}
          <Link
            href="/emergency"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            {t.nav.familyPortal}
          </Link>

          {isSignedIn ? (
            <div className="pt-2 flex gap-2">
              {isUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    lockVault(false);
                    setMobileOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white bg-red-600/90 hover:bg-red-600 cursor-pointer"
                >
                  {t.vault.lockVault}
                </button>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-slate-200 bg-[#172030] border border-white/15 hover:bg-[#1E2A3F] cursor-pointer"
              >
                {t.vault.signOut}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="block text-center mt-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-950 bg-slate-50 hover:bg-white"
            >
              {t.nav.signIn}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
