"use client";
import { useEffect } from "react";
import i18n from "@/lib/i18n";

export function LangWatcher() {
  useEffect(() => {
    const applyDir = () => {
      const lang = i18n.language || "en";
      document.documentElement.lang = lang;
      document.documentElement.dir = lang.startsWith("ar") ? "rtl" : "ltr";
    };
    applyDir();
    i18n.on("languageChanged", applyDir);
    return () => {
      i18n.off("languageChanged", applyDir);
    };
  }, []);
  return null;
}
