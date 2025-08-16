// src/app/page.tsx
"use client";

import SOSButton from "@/components/SOSButton";
import { useStore } from "@/lib/store";
import { useTranslation } from "react-i18next";

export default function HomePage() {
  const { t } = useTranslation();
  const status = useStore((s) => s.sosStatus);
  const lastIncident = useStore((s) => s.incidents[0]);

  return (
    <div className="space-y-6 py-6">
      <section className="flex flex-col items-center gap-4">
        <SOSButton />
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">{t("home.lastIncident")}</h2>
        {lastIncident ? (
          <div className="text-sm">
            <div>{new Date(lastIncident.timestamp).toLocaleString()}</div>
            <div>
              {t("home.silent")}: {lastIncident.silent ? t("common.yes") : t("common.no")}
            </div>
            {lastIncident.category && (
              <div>Type: {lastIncident.category}</div>
            )}
            {lastIncident.location && (
              <div>
                {t("home.location")}:{" "}
                {lastIncident.location.lat.toFixed(5)},{" "}
                {lastIncident.location.lng.toFixed(5)}
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm text-neutral-400">{t("home.noIncidents")}</div>
        )}
      </section>
    </div>
  );
}
