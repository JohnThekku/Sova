// src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import I18nProvider from "@/providers/I18nProvider";
import LangSwitch from "@/components/LangSwitch";
import BottomNav from "@/components/BottomNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sova",
  description: "Sova PWA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className + " bg-black text-white"}>
        {/* Top: Sova + language toggle */}
        <header className="sticky top-0 z-40 border-b border-neutral-900 bg-black/70 backdrop-blur">
          <div className="mx-auto max-w-md px-4 h-14 flex items-center justify-between">
            <div className="text-xl font-bold">Sova</div>
            <LangSwitch />
          </div>
        </header>

        <I18nProvider>
          <main className="mx-auto max-w-md px-4 pb-24">{children}</main>
        </I18nProvider>

        {/* Bottom tab bar */}
        <BottomNav />
      </body>
    </html>
  );
}
