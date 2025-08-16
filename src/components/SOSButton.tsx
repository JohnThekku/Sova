// src/components/SOSButton.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useStore, type DistressCategory } from "@/lib/store";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

// tiny helper instead of clsx
function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const TYPES: DistressCategory[] = [
  "general",
  "medical",
  "criminal",
  "fire",
  "accident",
  "other",
];

export default function SOSButton() {
  const { t } = useTranslation();
  const router = useRouter();

  const startSOS   = useStore((s) => s.startSOS);
  const cancelSOS  = useStore((s) => s.cancelSOS);
  const sosStatus  = useStore((s) => s.sosStatus);

  const [confirming, setConfirming] = useState(false);
  const [seconds, setSeconds]       = useState(6);
  const [selected, setSelected]     = useState<DistressCategory | null>(null);
  const timerRef = useRef<number | null>(null);

  const isActive = sosStatus === "active";
  const pulsing  = confirming || isActive;

  function onPressMain() {
    if (isActive) {
      // Active -> a single tap cancels
      cancelSOS();
      return;
    }
    // Idle -> start arming flow
    setSelected(null);
    setSeconds(6);
    setConfirming(true);
  }

  // countdown while confirming
  useEffect(() => {
    if (!confirming) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [confirming]);

  // send when it reaches 0
  useEffect(() => {
    if (!confirming) return;
    if (seconds <= 0) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setConfirming(false);
      startSOS(selected ?? "general");
      router.push("/live");
    }
  }, [seconds, confirming, selected, startSOS, router]);

  function cancelArming() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setConfirming(false);
    setSeconds(6);
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <button
        onClick={onPressMain}
        className={cx(
          "w-44 h-44 rounded-full font-extrabold text-4xl",
          "flex items-center justify-center shadow-lg select-none border-2 border-neutral-300/40",
          isActive ? "bg-red-700 text-white" : "bg-red-600 text-white",
          pulsing && "animate-pulse"
        )}
        aria-label={isActive ? (t("home.cancelDistress") as string) || "Cancel" : "SOS"}
      >
        {isActive ? (t("home.cancelDistress") as string) || "Cancel" : "SOS"}
      </button>

      <div className="text-sm text-neutral-400">
        {t("home.status")}: {sosStatus}
      </div>

      {/* Arming sheet / modal */}
      {confirming && (
        <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60" onClick={cancelArming} />

          {/* Sheet */}
          <div className="relative w-full sm:w-[380px] m-0 sm:m-8 rounded-t-2xl sm:rounded-2xl bg-neutral-900 border border-neutral-800 p-4 space-y-4">
            <div className="text-lg font-semibold">
              {(t("home.arming") as string) || "Arming"}…{" "}
              <span className="text-red-500">{seconds}s</span>
            </div>

            <div className="text-sm text-neutral-400">
              {(t("home.armingHint") as string) ||
                "Select a distress type or wait to send a general distress."}
            </div>

            {/* Distress type chips */}
            <div className="flex flex-wrap gap-2">
              {TYPES.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelected(k)}
                  className={cx(
                    "px-3 py-1.5 rounded-full text-sm border",
                    selected === k
                      ? "bg-white text-black border-white"
                      : "bg-neutral-800 text-white border-neutral-700"
                  )}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Big red cancel */}
            <button
              type="button"
              onClick={cancelArming}
              className="w-full py-3 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white"
            >
              {(t("home.cancelDistress") as string) || "Cancel distress"}
            </button>

            <div className="text-xs text-neutral-500">
              {(t("home.willSend", {
                category: selected ?? "general",
                seconds,
              }) as string) ||
                `Will send ${selected ?? "general"} distress in ${seconds}s unless you cancel.`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
