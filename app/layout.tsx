import type { Metadata } from "next";
import "@fontsource/noto-sans-arabic/400.css";
import "@fontsource/noto-sans-arabic/500.css";
import "@fontsource/noto-sans-arabic/600.css";
import "@fontsource/noto-sans-arabic/700.css";
import "@fontsource/noto-sans-arabic/800.css";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { VaultSessionProvider } from "@/components/VaultSessionProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Emergency Key Vault — Zero-Knowledge Recovery Keys & Trusted Access",
  description:
    "Organize recovery keys and 2FA backup codes with local AES-256-GCM dual-wrapped DEK encryption, printable A4 Emergency Kits, and server-enforced time-delayed trusted access.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-[#0B0F17] text-slate-50 selection:bg-emerald-500/30 selection:text-emerald-100">
        <LanguageProvider>
          <VaultSessionProvider>
            <Navbar />
            <div className="flex-1 flex flex-col">{children}</div>
            <Footer />
          </VaultSessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
