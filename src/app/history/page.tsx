"use client";
import { useStore } from "@/lib/store";
import { useTranslation } from "react-i18next";

export default function HistoryPage() {
  const { t } = useTranslation();
  const incidents = useStore(s => s.incidents);

  return (
    <div className="py-4 space-y-3">
      <h1 className="text-xl font-semibold">{t("history.title")}</h1>
      <div className="space-y-2">
        {incidents.length === 0 && (
          <div className="text-sm text-neutral-400">{t("history.none")}</div>
        )}
        {incidents.map((inc, idx) => (
          <div key={idx} className="card flex items-center justify-between">
            <div className="text-sm">
              <div className="font-medium">{new Date(inc.timestamp).toLocaleString()}</div>
              <div className="text-neutral-400 text-xs">{inc.id}</div>
              {inc.location && (
                <div className="text-xs">Lat {inc.location.lat.toFixed(4)}, Lng {inc.location.lng.toFixed(4)}</div>
              )}
            </div>
            <div className="text-xs">{inc.silent ? t("common.silent") : t("common.audible")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
