// src/components/LangSwitch.tsx
"use client";

import { useTranslation } from "react-i18next";

export default function LangSwitch() {
  const { i18n } = useTranslation();
  const cur = i18n.language?.startsWith("ar") ? "ar" : "en";
  function toggle() {
    i18n.changeLanguage(cur === "en" ? "ar" : "en");
  }
  return (
    <button
      onClick={toggle}
      className="px-2 py-1 rounded-lg bg-neutral-800 text-sm"
      aria-label="Change language"
    >
      {cur.toUpperCase()}
    </button>
  );
}
