"use client";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function TrackPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const incidents = useStore(s => s.incidents);
  const setLiveLocation = useStore(s => s.setLiveLocation);

  useEffect(() => {
    // mock: if id matches an incident, center map to its last location (if any)
    const inc = incidents.find(i => i.id === id);
    if (inc && inc.location) {
      setLiveLocation(inc.location);
    }
  }, [id, incidents, setLiveLocation]);

  return (
    <div className="py-4 space-y-3">
      <h1 className="text-xl font-semibold">{t("track.title")} #{id}</h1>
      <div className="rounded-2xl overflow-hidden border border-neutral-800">
        <MapView />
      </div>
      <div className="text-sm text-neutral-400">{t("track.disclaimer")}</div>
    </div>
  );
}
