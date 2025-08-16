// src/lib/store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

/** ===== Public types you can import elsewhere ===== */
export type DistressCategory =
  | "general"
  | "medical"
  | "criminal"
  | "fire"
  | "accident"
  | "other";

export type LatLng = { lat: number; lng: number; accuracy?: number };

export type Incident = {
  id: string;
  timestamp: number;
  silent: boolean;
  category?: DistressCategory;
  location?: LatLng;
};

export type Pinned = { id: string; lat: number; lng: number; timestamp: number };

/** ===== Store shape ===== */
type State = {
  // SOS / UI
  silentMode: boolean;
  sosStatus: "idle" | "arming" | "active";
  incidents: Incident[];

  // Profile encryption artifacts
  profileCipher: string | null;
  pinHash: string | null;

  // Live location & pins
  liveLocation: LatLng | null;
  pinnedLocations: Pinned[];
  /** Target for map to fly/center to (null after consumed) */
  mapTarget: { lat: number; lng: number } | null;

  // Authorities (country helplines etc.)
  authorities: { label: string; phone: string }[];

  /** ===== Actions / setters ===== */
  toggleSilent: () => void;

  /** Start SOS and record incident (category required) */
  startSOS: (category: DistressCategory) => void;
  /** Cancel (set status back to idle) */
  cancelSOS: () => void;

  setLiveLocation: (loc: LatLng | null) => void;

  /** Pin current live location (no-op if none) */
  pinCurrentLocation: () => void;
  removePin: (id: string) => void;
  clearPins: () => void;
  setMapTarget: (target: { lat: number; lng: number } | null) => void;

  /** Profile encryption setters */
  setProfileCipher: (cipher: string | null) => void;
  setPinHash: (hash: string | null) => void;

  /** Authorities setter */
  setAuthorities: (auths: { label: string; phone: string }[]) => void;
};

/** ===== Implementation ===== */
export const useStore = create<State>()(
  persist(
    (set, get) => ({
      // Defaults
      silentMode: false,
      sosStatus: "idle",
      incidents: [],

      profileCipher: null,
      pinHash: null,

      liveLocation: null,
      pinnedLocations: [],
      mapTarget: null,

      // Provide one empty authority by default
      authorities: [{ label: "Police", phone: "" }],

      // UI toggles
      toggleSilent: () => set((s) => ({ silentMode: !s.silentMode })),

      // SOS
      startSOS: (category) => {
        const { silentMode, liveLocation } = get();
        const inc: Incident = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          silent: silentMode,
          category,
          location: liveLocation ?? undefined,
        };
        set((s) => ({
          incidents: [inc, ...s.incidents].slice(0, 50), // keep last 50
          sosStatus: "active",
        }));
      },

      cancelSOS: () => set({ sosStatus: "idle" }),

      // Live location
      setLiveLocation: (loc) => set({ liveLocation: loc }),

      // Pins
      pinCurrentLocation: () => {
        const loc = get().liveLocation;
        if (!loc) return;
        const p: Pinned = {
          id: crypto.randomUUID(),
          lat: loc.lat,
          lng: loc.lng,
          timestamp: Date.now(),
        };
        set((s) => ({
          pinnedLocations: [p, ...s.pinnedLocations].slice(0, 200), // cap to 200
        }));
      },

      removePin: (id) =>
        set((s) => ({
          pinnedLocations: s.pinnedLocations.filter((p) => p.id !== id),
        })),

      clearPins: () => set({ pinnedLocations: [] }),

      setMapTarget: (target) => set({ mapTarget: target }),

      // Profile encryption
      setProfileCipher: (cipher) => set({ profileCipher: cipher }),
      setPinHash: (hash) => set({ pinHash: hash }),

      // Authorities
      setAuthorities: (auths) => set({ authorities: auths }),
    }),
    {
      name: "sova-store",
      /** bump this when you change the stored shape */
      version: 3,
      migrate: (persisted: any, fromVersion) => {
        // Provide safe defaults and add new fields if missing
        const b = persisted ?? {};
        const state: State = {
          silentMode: b.silentMode ?? false,
          sosStatus: b.sosStatus ?? "idle",
          incidents: Array.isArray(b.incidents) ? b.incidents : [],

          profileCipher: b.profileCipher ?? null,
          pinHash: b.pinHash ?? null,

          liveLocation: b.liveLocation ?? null,
          pinnedLocations: Array.isArray(b.pinnedLocations) ? b.pinnedLocations : [],
          mapTarget: b.mapTarget ?? null,

          authorities:
            Array.isArray(b.authorities) && b.authorities.length
              ? b.authorities
              : [{ label: "Police", phone: "" }],

          // Fill actions with no-ops; zustand will replace with real ones at runtime
          toggleSilent: () => {},
          startSOS: () => {},
          cancelSOS: () => {},
          setLiveLocation: () => {},
          pinCurrentLocation: () => {},
          removePin: () => {},
          clearPins: () => {},
          setMapTarget: () => {},
          setProfileCipher: () => {},
          setPinHash: () => {},
          setAuthorities: () => {},
        };

        // Example of targeted migrations if you ever need them:
        // if (fromVersion < 3) { /* normalize something */ }

        return state;
      },
    }
  )
);
