"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="flex-1 flex flex-col bg-slate-50">
      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 pt-16 pb-14 text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            {t.home.eyebrow}
          </p>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
            {t.home.headline}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {t.home.subheadline}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/emergency-kit"
              className="px-6 py-3 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-800 transition-colors text-sm shadow-xs"
            >
              {t.home.ctaKit}
            </Link>
            <Link
              href="/vault"
              className="px-6 py-3 bg-white text-slate-900 font-semibold rounded-xl border border-slate-300 hover:bg-slate-100 transition-colors text-sm"
            >
              {t.home.ctaVault}
            </Link>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 pb-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2.5">
              <h2 className="font-bold text-base text-slate-900">
                {t.home.feat1Title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.home.feat1Desc}
              </p>
            </article>

            <article className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2.5">
              <h2 className="font-bold text-base text-slate-900">
                {t.home.feat2Title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.home.feat2Desc}
              </p>
            </article>

            <article className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2.5">
              <h2 className="font-bold text-base text-slate-900">
                {t.home.feat3Title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.home.feat3Desc}
              </p>
            </article>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 pb-16">
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 text-sm leading-relaxed">
            {t.home.securityBanner}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 px-4">
        {t.home.footerNote}
      </footer>
    </div>
  );
}
