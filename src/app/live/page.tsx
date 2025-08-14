"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { useTranslation } from "react-i18next";
import { speak } from "@/utils/tts";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function LivePage() {
  const { t } = useTranslation();

  const sosStatus = useStore((s) => s.sosStatus);
  const silentMode = useStore((s) => s.silentMode);
  const setLiveLocation = useStore((s) => s.setLiveLocation);
  const addPinnedLocation = useStore((s) => s.addPinnedLocation);
  const loc = useStore((s) => s.liveLocation);

  // start/stop geolocation with SOS
  useEffect(() => {
    let watchId: number | null = null;
    if (sosStatus === "active" && "geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (p) => setLiveLocation({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
        (err) => console.error("Geolocation error:", err),
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    }
    return () => {
      if (watchId !== null && "geolocation" in navigator) navigator.geolocation.clearWatch(watchId);
    };
  }, [sosStatus, setLiveLocation]);

  // speak once when SOS activates
  const spokeRef = useRef(false);
  useEffect(() => {
    if (sosStatus !== "active") { spokeRef.current = false; return; }
    if (silentMode || spokeRef.current) return;
    (async () => { try { await speak(t("live.aiScript")); spokeRef.current = true; } catch {} })();
  }, [sosStatus, silentMode, t]);

  async function pinCurrent() {
    // if we already have a live fix, use it
    if (loc) { addPinnedLocation(loc); return; }

    // otherwise get one reading now
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (p) => addPinnedLocation({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
        (err) => console.error("Pin geolocation error:", err),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
      );
    }
  }

  return (
    <div className="py-4 space-y-3">
      <h1 className="text-xl font-semibold">{t("live.title")}</h1>

      <div className="card space-y-2">
        <div className="text-sm">
          {sosStatus === "active"
            ? <span className="text-green-400">{t("live.trackingActive")}</span>
            : <span className="text-neutral-400">{t("live.waitingForSOS")}</span>}
        </div>

        <div className="flex gap-2">
          <button className="button rounded-lg px-3 py-2 bg-neutral-800" onClick={pinCurrent}>
            📍 {t("live.pinCurrent") || "Pin current location"}
          </button>
        </div>

        <div className="text-sm text-neutral-400">
          {loc
            ? <>Lat: {loc.lat.toFixed(5)}, Lng: {loc.lng.toFixed(5)} ({Math.round(loc.accuracy ?? 0)}m)</>
            : t("live.noLocation")}
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border border-neutral-800">
        <MapView />
      </div>
    </div>
  );
}
