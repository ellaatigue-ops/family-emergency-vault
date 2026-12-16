import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Family Emergency Vault — Zero-Knowledge Recovery Keys & Family Access",
  description:
    "Organize recovery keys and 2FA backup codes with local AES-256-GCM dual-wrapped DEK encryption, printable A4 Emergency Kits, and server-enforced time-delayed family access.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <LanguageProvider>
          <Navbar />
          <div className="flex-1 flex flex-col">{children}</div>
        </LanguageProvider>
      </body>
    </html>
  );
}
