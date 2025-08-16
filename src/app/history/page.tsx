"use client";

import { useStore } from "@/lib/store";

export default function HistoryPage() {
  const incidents = useStore(s => s.incidents);

  if (!incidents.length) {
    return (
      <div className="py-6 text-sm text-neutral-400">
        No past incidents
      </div>
    );
  }

  return (
    <div className="py-6 space-y-3">
      <h1 className="text-xl font-semibold">History</h1>
      {incidents.map(inc => (
        <div key={inc.id} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4 space-y-1">
          <div className="text-sm text-neutral-300">
            {new Date(inc.timestamp).toLocaleString()}
          </div>
          <div className="text-sm">
            Silent: {inc.silent ? "Yes" : "No"}
          </div>
          {inc.category && (
            <div className="text-sm">
              Type: <span className="font-medium">{inc.category}</span>
            </div>
          )}
          {inc.location && (
            <div className="text-xs text-neutral-400">
              {inc.location.lat.toFixed(5)}, {inc.location.lng.toFixed(5)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
