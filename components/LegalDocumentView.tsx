"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { LEGAL_I18N } from "@/lib/legal-i18n";

interface LegalDocumentViewProps {
  doc: "terms" | "privacy" | "legalNotice";
}

export default function LegalDocumentView({ doc }: LegalDocumentViewProps) {
  const { locale } = useLanguage();
  const legal = LEGAL_I18N[locale];

  const page =
    doc === "terms"
      ? legal.termsPage
      : doc === "privacy"
        ? legal.privacyPage
        : legal.legalNoticePage;

  const tabClass = (active: boolean) =>
    `px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
      active
        ? "bg-slate-50 text-slate-950"
        : "text-slate-300 hover:text-white hover:bg-white/10"
    }`;

  return (
    <main className="flex-1 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Quick switcher across all 3 legal documents */}
        <nav className="inline-flex flex-wrap gap-1.5 p-1 bg-[#111824] border border-white/10 rounded-xl">
          <Link href="/terms" className={tabClass(doc === "terms")}>
            {legal.footer.terms}
          </Link>
          <Link href="/privacy" className={tabClass(doc === "privacy")}>
            {legal.footer.privacy}
          </Link>
          <Link href="/legal-notice" className={tabClass(doc === "legalNotice")}>
            {legal.footer.legalNotice}
          </Link>
        </nav>

        <article className="bg-[#111824] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <header className="border-b border-white/10 pb-5 space-y-2">
            <p className="text-xs font-mono text-emerald-400">{legal.lastUpdated}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {page.title}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">{page.subtitle}</p>
          </header>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs leading-relaxed">
            {legal.counselNotice}
          </div>

          <div className="space-y-6">
            {page.sections.map((section, idx) => (
              <section key={idx} className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm text-slate-300 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
