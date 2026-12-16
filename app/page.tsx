"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { EXTRA_I18N } from "@/lib/i18n-extra";

export default function HomePage() {
  const { t, locale } = useLanguage();
  const extra = EXTRA_I18N[locale];

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 pt-12 sm:pt-20 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-mono font-semibold uppercase tracking-[0.18em] text-emerald-400">
                {t.home.eyebrow}
              </p>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                {t.home.headline}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {t.home.subheadline}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href="/vault"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-slate-50 text-slate-950 font-semibold rounded-xl hover:bg-white transition-colors text-sm shadow-sm"
                >
                  {t.home.ctaVault}
                </Link>
                <Link
                  href="/emergency-kit"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-[#151D2B] text-slate-100 font-semibold rounded-xl border border-white/15 hover:border-white/30 hover:bg-[#1A2436] transition-colors text-sm"
                >
                  {t.home.ctaKit}
                </Link>
              </div>
            </div>

            {/* Bespoke Product Showcase: Obsidian Vault + Tangible A4 Emergency Kit */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl bg-[#111824] border border-white/10 p-5 sm:p-6 shadow-2xl space-y-4">
                {/* Vault Mini Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-mono text-slate-200">
                      {extra.landing.previewVaultLabel}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    DEK v2 · AAD
                  </span>
                </div>

                {/* Encrypted Items Preview */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-[#172030] border border-white/8 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        Apple ID Recovery Key
                      </p>
                      <p dir="ltr" className="text-xs font-mono text-slate-400 mt-0.5">
                        RK9A-••••-••••-••••-55HF
                      </p>
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 shrink-0">
                      AES-GCM
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl bg-[#172030] border border-white/8 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        Google 2FA Backup Codes
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        7 / 8 {t.vault.remainingCodes}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white/8 text-slate-300 shrink-0">
                      2FA
                    </span>
                  </div>
                </div>

                {/* Tangible A4 Paper Sheet Preview Card */}
                <div className="rounded-xl bg-white text-slate-900 p-4 border border-slate-200 shadow-lg flex items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-100 text-red-800">
                      {extra.landing.previewPaperLabel}
                    </span>
                    <p dir="ltr" className="font-mono text-xs sm:text-sm font-bold text-slate-900 truncate">
                      A9F2-K4M8-P7Q1-X3Z9-B6D5-R8T2
                    </p>
                    <p className="text-xs text-slate-500">
                      {extra.landing.previewWaitLabel}
                    </p>
                  </div>
                  {/* Crisp mini QR icon */}
                  <div className="w-12 h-12 rounded-lg border border-slate-300 bg-slate-50 p-1.5 shrink-0 grid grid-cols-3 gap-0.5">
                    <span className="bg-slate-900 rounded-[1px]" />
                    <span className="bg-slate-200 rounded-[1px]" />
                    <span className="bg-slate-900 rounded-[1px]" />
                    <span className="bg-slate-200 rounded-[1px]" />
                    <span className="bg-slate-900 rounded-[1px]" />
                    <span className="bg-slate-900 rounded-[1px]" />
                    <span className="bg-slate-900 rounded-[1px]" />
                    <span className="bg-slate-200 rounded-[1px]" />
                    <span className="bg-slate-900 rounded-[1px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Security Pillars */}
        <section className="max-w-6xl mx-auto px-4 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article className="bg-[#111824] p-6 rounded-2xl border border-white/10 space-y-3 hover:border-white/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="font-bold text-base text-white">{t.home.feat1Title}</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{t.home.feat1Desc}</p>
            </article>

            <article className="bg-[#111824] p-6 rounded-2xl border border-white/10 space-y-3 hover:border-white/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 text-slate-200 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6v-8z" />
                </svg>
              </div>
              <h2 className="font-bold text-base text-white">{t.home.feat2Title}</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{t.home.feat2Desc}</p>
            </article>

            <article className="bg-[#111824] p-6 rounded-2xl border border-white/10 space-y-3 hover:border-white/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-400/20 text-amber-400 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="font-bold text-base text-white">{t.home.feat3Title}</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{t.home.feat3Desc}</p>
            </article>
          </div>
        </section>

        {/* How Split-Key Works */}
        <section className="max-w-6xl mx-auto px-4 pb-20">
          <div className="bg-[#111824] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <h2 className="text-lg sm:text-xl font-bold text-white">
                {extra.landing.howItWorksTitle}
              </h2>
              <span className="text-xs font-mono text-emerald-400">
                PBKDF2 600k · AES-256-GCM
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-100">
                  {extra.landing.step1Title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {extra.landing.step1Desc}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-100">
                  {extra.landing.step2Title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {extra.landing.step2Desc}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-100">
                  {extra.landing.step3Title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {extra.landing.step3Desc}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500 px-4">
        {t.home.footerNote}
      </footer>
    </div>
  );
}
