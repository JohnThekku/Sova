"use client";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";

export default function Header() {
  const { t, i18n } = useTranslation();
  const [lang, setLang] = useState(i18n.language || "en");

  useEffect(() => {
    setLang(i18n.language);
  }, [i18n.language]);

  function toggleLang() {
    const next = lang.startsWith("ar") ? "en" : "ar";
    i18n.changeLanguage(next);
    setLang(next);
  }

  return (
    <header className="flex items-center justify-between py-3 px-4">
      <Link href="/" className="text-lg font-semibold">Sova</Link>
      <nav className="flex gap-3 text-sm">
        <Link href="/live">{t("nav.live")}</Link>
        <Link href="/history">{t("nav.history")}</Link>
        <Link href="/profile">{t("nav.profile")}</Link>
        <button className="button rounded-lg bg-neutral-800 px-2" onClick={toggleLang}>
          {lang.startsWith("ar") ? "AR" : "EN"}
        </button>
      </nav>
    </header>
  );
}
