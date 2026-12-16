"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { LEGAL_I18N } from "@/lib/legal-i18n";

export default function Footer() {
  const { locale } = useLanguage();
  const legal = LEGAL_I18N[locale];

  return (
    <footer className="print:hidden border-t border-white/10 bg-[#090D14] py-6 px-4">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <p className="text-center sm:text-start leading-relaxed">
          {legal.footer.tagline}
        </p>

        <nav
          aria-label="Legal"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 shrink-0"
        >
          <Link href="/terms" className="hover:text-white transition-colors">
            {legal.footer.terms}
          </Link>
          <Link href="/privacy" className="hover:text-white transition-colors">
            {legal.footer.privacy}
          </Link>
          <Link href="/terms" className="hover:text-white transition-colors">
            {legal.footer.disclaimer}
          </Link>
          <Link href="/legal-notice" className="hover:text-white transition-colors">
            {legal.footer.legalNotice}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
