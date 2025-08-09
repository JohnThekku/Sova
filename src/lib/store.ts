"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Location = { lat: number; lng: number; accuracy?: number };
type Incident = {
  id: string;
  timestamp: number;
  silent: boolean;
  location?: Location | null;
};

type State = {
  silentMode: boolean;
  sosStatus: "idle" | "active" | "cancelled";
  incidents: Incident[];
  liveLocation: Location | null;
  profileCipher: string | null;
  pinHash: string | null;
  // actions
  toggleSilent: () => void;
  startSOS: () => void;
  cancelSOS: () => void;
  setLiveLocation: (loc: Location | null) => void;
  setProfileCipher: (c: string | null) => void;
  setPinHash: (h: string | null) => void;
};

export const useStore = create<State>()(persist((set, get) => ({
  silentMode: false,
  sosStatus: "idle",
  incidents: [],
  liveLocation: null,
  profileCipher: null,
  pinHash: null,

  toggleSilent: () => set(s => ({ silentMode: !s.silentMode })),

  startSOS: () => {
    const { silentMode, liveLocation } = get();
    const id = crypto.randomUUID();
    const inc: Incident = {
      id,
      timestamp: Date.now(),
      silent: silentMode,
      location: liveLocation
    };
    set(s => ({ sosStatus: "active", incidents: [inc, ...s.incidents] }));
    // Fire and forget mock API
    fetch("/api/sos/start", { method: "POST" });
  },

  cancelSOS: () => {
    set({ sosStatus: "cancelled" });
    fetch("/api/sos/cancel", { method: "POST" });
  },

  setLiveLocation: (loc) => {
    set({ liveLocation: loc });
    if (get().sosStatus === "active" && loc) {
      fetch("/api/sos/location", { method: "POST" });
    }
  },

  setProfileCipher: (c) => set({ profileCipher: c }),
  setPinHash: (h) => set({ pinHash: h })
}), {
  name: "sova-store"
}));
