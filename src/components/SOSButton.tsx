"use client";
import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { useTranslation } from "react-i18next";
import { speak } from "@/utils/tts";

export default function SOSButton() {
  const { t } = useTranslation();
  const { toggleSilent, silentMode, startSOS, cancelSOS, sosStatus } = useStore();
  const [pressStart, setPressStart] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  function onPointerDown() {
    setPressStart(Date.now());
    timer.current = window.setTimeout(() => {
      toggleSilent();
      speak(silentMode ? t("sos.silentOff") : t("sos.silentOn"));
    }, 1000); // long-press to toggle silent
  }
  function onPointerUp() {
    if (timer.current) window.clearTimeout(timer.current);
    // Short tap triggers SOS
    if (pressStart && Date.now() - pressStart < 1000) {
      if (sosStatus === "idle" || sosStatus === "cancelled") {
        startSOS();
      } else {
        cancelSOS();
      }
    }
    setPressStart(null);
  }

  return (
    <button
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      className="button h-52 w-52 rounded-full bg-brand-red text-white text-3xl font-bold animate-pulseSOS shadow-2xl select-none"
      aria-label="SOS"
    >
      {sosStatus === "active" ? t("sos.cancel") : "SOS"}
    </button>
  );
}
