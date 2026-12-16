"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { computeKeyFingerprint, generateEmergencyKey } from "@/lib/crypto";
import { useLanguage } from "@/components/LanguageProvider";
import { EXTRA_I18N } from "@/lib/i18n-extra";
import { LEGAL_I18N } from "@/lib/legal-i18n";

export interface EmergencyKitGeneratorProps {
  initialOwnerName?: string;
  initialOwnerEmail?: string;
  initialTrustedContact?: string;
  initialWaitDays?: number;
  initialEmergencyKey?: string;
  allowKeyRotation?: boolean;
  isVaultLinked?: boolean;
  showSignedInStandaloneWarning?: boolean;
}

export default function EmergencyKitGenerator({
  initialOwnerName = "",
  initialOwnerEmail = "",
  initialTrustedContact = "",
  initialWaitDays = 7,
  initialEmergencyKey = "",
  allowKeyRotation = true,
  isVaultLinked = false,
  showSignedInStandaloneWarning = false,
}: EmergencyKitGeneratorProps) {
  const { t, meta, locale } = useLanguage();
  const extra = EXTRA_I18N[locale];
  const legal = LEGAL_I18N[locale];

  const [ownerName, setOwnerName] = useState(initialOwnerName);
  const [ownerEmail, setOwnerEmail] = useState(initialOwnerEmail);
  const [trustedContact, setTrustedContact] = useState(initialTrustedContact);
  const [waitDays, setWaitDays] = useState(initialWaitDays);
  const [emergencyKey, setEmergencyKey] = useState(initialEmergencyKey);
  const [fingerprint, setFingerprint] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [portalUrl, setPortalUrl] = useState("https://your-vault-app.com/emergency");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setPortalUrl(`${window.location.origin}/emergency`);
    }
  }, []);

  useEffect(() => {
    if (!emergencyKey) {
      setEmergencyKey(generateEmergencyKey());
    }
  }, [emergencyKey]);

  useEffect(() => {
    if (!emergencyKey) return;
    let active = true;

    computeKeyFingerprint(emergencyKey)
      .then((fp) => {
        if (active) setFingerprint(fp);
      })
      .catch(() => {});

    const qrPayload = JSON.stringify({
      url: portalUrl,
      email: ownerEmail || "owner@example.com",
      key: emergencyKey,
    });

    QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: "H",
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => console.error("QR generation failed:", err));

    return () => {
      active = false;
    };
  }, [emergencyKey, ownerEmail, portalUrl]);

  const issuedDate = new Date().toLocaleDateString(meta.dateLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-6">
      {/* Warning if signed-in user opened standalone unlinked generator directly */}
      {showSignedInStandaloneWarning && !isVaultLinked && (
        <div className="print:hidden bg-amber-500/10 border border-amber-400/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-amber-200 leading-relaxed flex-1">
            {extra.kitExtra.standaloneSignedInWarn}
          </p>
          <Link
            href="/vault"
            className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-300 rounded-lg hover:bg-amber-200 shrink-0"
          >
            {extra.kitExtra.goToVaultBtn}
          </Link>
        </div>
      )}

      {/* Screen-only Dark Controls */}
      <section className="print:hidden bg-[#111824] border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-white">{t.kit.previewTitle}</h1>
              {isVaultLinked && (
                <span className="px-2.5 py-0.5 text-[11px] font-mono font-semibold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  ● {extra.kitExtra.vaultLinkedBadge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{t.kit.previewSubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {allowKeyRotation && (
              <button
                type="button"
                onClick={() => setEmergencyKey(generateEmergencyKey())}
                className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-[#172030] border border-white/15 rounded-lg hover:bg-[#1E2A3F] cursor-pointer"
              >
                {t.kit.rotateButton}
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-bold text-slate-950 bg-slate-50 rounded-lg hover:bg-white cursor-pointer"
            >
              {t.kit.printButton}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {t.kit.ownerNameLabel}
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder={extra.kitExtra.ownerPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {t.kit.ownerEmailLabel}
            </label>
            <input
              type="email"
              dir="ltr"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="owner@example.com"
              className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {t.kit.trustedContactLabel}
            </label>
            <input
              type="text"
              value={trustedContact}
              onChange={(e) => setTrustedContact(e.target.value)}
              placeholder={extra.kitExtra.contactPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {t.kit.waitDaysLabel}
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={waitDays}
              onChange={(e) =>
                setWaitDays(Math.min(30, Math.max(1, Number(e.target.value) || 7)))
              }
              className="w-full px-3 py-2 text-sm bg-[#0B0F17] border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>
        </div>

        <p className="text-xs text-slate-400">{t.kit.offlineNotice}</p>
      </section>

      {/* Realistic Crisp-White Printable A4 Emergency Kit Sheet */}
      <article className="bg-white text-slate-900 border-2 border-slate-900 rounded-xl p-6 sm:p-8 shadow-2xl print:shadow-none print:rounded-none print:p-6">
        <header className="border-b-2 border-slate-200 pb-4 mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-1 text-xs font-bold bg-red-100 text-red-800 rounded mb-2">
              {t.kit.confidentialBadge}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t.kit.sheetTitle}
            </h2>
            <p className="text-xs text-slate-600 mt-1">{t.kit.sheetSubtitle}</p>
          </div>
          <div className="text-xs text-slate-500">
            <p>{t.kit.issuedLabel}</p>
            <p className="font-semibold text-slate-800">{issuedDate}</p>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center bg-slate-50 p-5 rounded-xl border border-slate-200 mb-6">
          <div className="sm:col-span-2 space-y-3 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">{t.kit.ownerField}</span>
              <strong className="text-slate-900">
                {ownerName || "______________________"}
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">{t.kit.emailField}</span>
              <code
                dir="ltr"
                className="text-xs font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-800"
              >
                {ownerEmail || "owner@example.com"}
              </code>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">{t.kit.contactField}</span>
              <strong className="text-slate-900">
                {trustedContact || "______________________"} ({waitDays}{" "}
                {t.contacts.daysSuffix})
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">{t.kit.portalUrlField}</span>
              <code dir="ltr" className="text-xs font-mono text-slate-700 break-all">
                {portalUrl}
              </code>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-white p-3 rounded-lg border border-slate-200">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="Emergency Key QR Code"
                className="w-36 h-36"
              />
            ) : (
              <div className="w-36 h-36 flex items-center justify-center text-xs text-slate-400">
                ...
              </div>
            )}
            <span className="text-xs text-slate-500 mt-2 text-center">
              {t.kit.qrCaption}
            </span>
          </div>
        </section>

        <section className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              {t.kit.emergencyKeyHeading}
            </h3>
            {fingerprint && (
              <span dir="ltr" className="text-xs font-mono text-slate-500">
                FP: {fingerprint}
              </span>
            )}
          </div>
          <div
            dir="ltr"
            className="text-center font-mono text-base sm:text-xl font-bold tracking-wider bg-slate-900 text-white py-3.5 px-4 rounded-lg select-all print:bg-slate-100 print:text-slate-900 print:border-2 print:border-slate-900"
          >
            {emergencyKey}
          </div>
        </section>

        <section className="mb-6 border border-dashed border-slate-400 rounded-lg p-4">
          <h3 className="text-xs font-bold text-slate-800">{t.kit.hintHeading}</h3>
          <div className="h-8 border-b border-slate-300 mt-3" />
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-1">
            {t.kit.stepsHeading}
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {t.kit.steps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </section>

        <footer className="mt-8 pt-4 border-t border-slate-200 space-y-2 text-xs text-slate-500">
          <div className="flex flex-wrap justify-between gap-2">
            <span>{t.kit.footerWarning}</span>
            <span className="font-mono">{t.kit.footerBadge}</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
            {legal.kitLegalLine}
          </p>
        </footer>
      </article>
    </div>
  );
}
