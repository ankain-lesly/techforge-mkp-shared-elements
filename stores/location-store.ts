import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type LocationMode = "gps" | "manual";

export type Coords = {
  latitude: number;
  longitude: number;
};

type LocationSelection = {
  coords: Coords;
  label?: string;
  updatedAt: number;
};

interface LocationState {
  mode: LocationMode;
  gps?: LocationSelection;
  manual?: LocationSelection;

  setGpsLocation: (coords: Coords, label?: string) => void;
  setManualLocation: (coords: Coords, label?: string) => void;
  clearManualLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      mode: "gps",
      gps: undefined,
      manual: undefined,

      setGpsLocation: (coords, label) =>
        set((state) => ({
          ...state,
          gps: { coords, label, updatedAt: Date.now() },
        })),

      setManualLocation: (coords, label) =>
        set((prev) => ({
          ...prev,
          mode: "manual",
          manual: { coords, label, updatedAt: Date.now() },
        })),

      clearManualLocation: () =>
        set((state) => ({
          ...state,
          mode: "gps",
          manual: undefined,
        })),
    }),
    {
      name: "customer-location-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        mode: state.mode,
        gps: state.gps,
        manual: state.manual,
      }),
    }
  )
);
