"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function LivePage() {
  const setLiveLocation     = useStore(s => s.setLiveLocation);
  const pinCurrentLocation  = useStore(s => s.pinCurrentLocation);
  const setMapTarget        = useStore(s => s.setMapTarget);
  const removePin           = useStore(s => s.removePin);
  const clearPins           = useStore(s => s.clearPins);
  const loc                 = useStore(s => s.liveLocation);
  const pins                = useStore(s => s.pinnedLocations);

  const [locError, setLocError] = useState<string | null>(null);
  const firstPinnedRef = useRef(false);

  function humanMessageFor(err: any) {
    const code = err?.code;
    if (code === 1 || err?.name === "NotAllowedError") {
      return "Location permission denied. Click the lock icon → Site settings → Allow Location, then refresh.";
    }
    if (code === 2 || err?.name === "PositionUnavailable") {
      return "Location unavailable. Turn on GPS/Location Services and try again.";
    }
    if (code === 3 || err?.name === "TimeoutError") {
      return "Getting location took too long. Move to an open area or try again.";
    }
    return "Could not get location. Ensure Location is allowed for this site.";
  }

  useEffect(() => {
    let watchId: number | null = null;
    let cancelled = false;
    let triedLow = false;

    const hi: PositionOptions = { enableHighAccuracy: true,  maximumAge: 5000,  timeout: 10000 };
    const lo: PositionOptions = { enableHighAccuracy: false, maximumAge: 10000, timeout: 20000 };

    function onSuccess(p: GeolocationPosition) {
      if (cancelled) return;
      setLocError(null);
      const newLoc = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy };
      setLiveLocation(newLoc);
      if (!firstPinnedRef.current) {
        firstPinnedRef.current = true;
        pinCurrentLocation();
      }
    }

    function onError(err: any) {
      // retry with lower accuracy if timeout
      if (!triedLow && (err?.code === 3 || err?.name === "TimeoutError")) {
        triedLow = true;
        navigator.geolocation.getCurrentPosition(onSuccess, onError, lo);
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        watchId = navigator.geolocation.watchPosition(onSuccess, onError, lo);
        return;
      }
      setLocError(humanMessageFor(err));
    }

    async function start() {
      if (!("geolocation" in navigator)) {
        setLocError("Geolocation is not supported in this browser.");
        return;
      }
      try {
        const perm = await (navigator as any).permissions?.query({ name: "geolocation" as any });
        if (perm && perm.state === "denied") {
          setLocError("Location is blocked. Click the lock icon → Site settings → Allow Location, then refresh.");
          return;
        }
      } catch {/* ignore */}

      navigator.geolocation.getCurrentPosition(onSuccess, onError, hi);
      watchId = navigator.geolocation.watchPosition(onSuccess, onError, hi);
    }

    start();
    return () => {
      cancelled = true;
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, [pinCurrentLocation, setLiveLocation]);

  return (
    <div className="py-4 space-y-3">
      <h1 className="text-xl font-semibold">Live</h1>

      <div className="card space-y-2">
        <div className="flex gap-2">
          <button
            className="button rounded-lg px-3 py-2 bg-neutral-800"
            onClick={pinCurrentLocation}
            disabled={!loc}
            title={!loc ? "Waiting for GPS fix…" : "Pin current location"}
          >
            {loc ? "Pin current location" : "Waiting for location…"}
          </button>
        </div>
        <div className="text-sm text-neutral-400">
          {locError
            ? (<><span>{locError}</span> <button className="underline ml-2" onClick={() => location.reload()}>Try again</button></>)
            : loc
              ? <>Lat: {loc.lat.toFixed(5)}, Lng: {loc.lng.toFixed(5)} (±{Math.round(loc.accuracy ?? 0)}m)</>
              : "Requesting location…"}
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border border-neutral-800">
        <MapView />
      </div>

      {/* Saved pins */}
      <section className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Saved pins</h2>
          <button
            className="text-xs px-2 py-1 rounded bg-neutral-800"
            onClick={clearPins}
            disabled={pins.length === 0}
          >
            Clear all
          </button>
        </div>

        {pins.length === 0 ? (
          <div className="text-sm text-neutral-400">No pins yet.</div>
        ) : (
          <ul className="space-y-2">
            {pins.map(p => (
              <li key={p.id} className="flex items-center justify-between gap-2">
                <div className="text-sm">
                  <div className="font-medium">
                    {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
                  </div>
                  <div className="text-xs text-neutral-500">
                    {new Date(p.timestamp).toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="text-xs px-2 py-1 rounded bg-neutral-800"
                    onClick={() => setMapTarget({ lat: p.lat, lng: p.lng })}
                  >
                    Center
                  </button>
                  <button
                    className="text-xs px-2 py-1 rounded bg-neutral-800"
                    onClick={() => navigator.clipboard?.writeText(`${p.lat},${p.lng}`)}
                  >
                    Copy
                  </button>
                  <button
                    className="text-xs px-2 py-1 rounded bg-red-600"
                    onClick={() => removePin(p.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
