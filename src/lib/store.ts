"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// ---- Types ----
export type Location = { lat: number; lng: number; accuracy?: number };
export type Incident = { id: string; timestamp: number; silent: boolean; location?: Location | null };
export type Authority = { label: string; phone: string };

type State = {
  // flags & status
  silentMode: boolean;
  sosStatus: "idle" | "active" | "cancelled";

  // data
  incidents: Incident[];
  liveLocation: Location | null;
  pinnedLocations: Location[];                 // NEW
  profileCipher: string | null;
  pinHash: string | null;
  authorities: Authority[];

  // actions
  toggleSilent: () => void;
  startSOS: () => void;
  cancelSOS: () => void;
  setLiveLocation: (loc: Location | null) => void;
  setProfileCipher: (c: string | null) => void;
  setPinHash: (h: string | null) => void;
  setAuthorities: (list: Authority[]) => void;

  addPinnedLocation: (loc: Location) => void; // NEW
  clearPinnedLocations: () => void;           // NEW
};

// ---- Store ----
export const useStore = create<State>()(
  persist(
    (set, get) => ({
      // initial state
      silentMode: false,
      sosStatus: "idle",
      incidents: [],
      liveLocation: null,
      pinnedLocations: [],                     // NEW
      profileCipher: null,
      pinHash: null,
      authorities: [],

      // actions
      toggleSilent: () => set((s) => ({ silentMode: !s.silentMode })),

      startSOS: () => {
        const { silentMode, liveLocation } = get();
        const id = crypto.randomUUID();
        const inc: Incident = {
          id,
          timestamp: Date.now(),
          silent: silentMode,
          location: liveLocation,
        };
        set((s) => ({ sosStatus: "active", incidents: [inc, ...s.incidents] }));
        // mock API
        fetch("/api/sos/start", { method: "POST" }).catch(() => {});
      },

      cancelSOS: () => {
        set({ sosStatus: "cancelled" });
        fetch("/api/sos/cancel", { method: "POST" }).catch(() => {});
      },

      setLiveLocation: (loc) => {
        set({ liveLocation: loc });
        if (get().sosStatus === "active" && loc) {
          fetch("/api/sos/location", { method: "POST" }).catch(() => {});
        }
      },

      setProfileCipher: (c) => set({ profileCipher: c }),
      setPinHash: (h) => set({ pinHash: h }),
      setAuthorities: (list) => set({ authorities: list }),

      addPinnedLocation: (loc) =>
        set((s) => ({ pinnedLocations: [loc, ...s.pinnedLocations].slice(0, 50) })), // keep last 50

      clearPinnedLocations: () => set({ pinnedLocations: [] }),
    }),
    {
      name: "sova-store",
      version: 3,
      migrate: (state: any, version) => {
        // add missing fields on upgrade
        if (!state) return state;
        if (version < 2) {
          state.authorities = Array.isArray(state.authorities) ? state.authorities : [];
        }
        if (version < 3) {
          state.pinnedLocations = Array.isArray(state.pinnedLocations) ? state.pinnedLocations : [];
        }
        return state;
      },
    }
  )
);
