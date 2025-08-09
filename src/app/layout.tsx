import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/providers/I18nProvider";
import { LangWatcher } from "@/components/LangWatcher";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Sova",
  description: "Web-first emergency SOS PWA",
  manifest: "/manifest.json",
  themeColor: "#e10600",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="safe container flex flex-col min-h-dvh">
        <I18nProvider>
          <LangWatcher />
          <ServiceWorkerRegister />
          <Header />
          <main className="flex-1 px-4">{children}</main>
          <BottomNav />
        </I18nProvider>
      </body>
    </html>
  );
}
