## Profile Sync - Future Implementation

This document outline profile syncing structure to be implemented in the future

```ts
import type { Driver, DriverSettings } from "@/@package/shared/types/schema";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";
import { useAuth } from "../../stores/auth-store";

interface DriverState {
  // State
  profile: Driver | null;
  settings: DriverSettings | null;
  isInitialized: boolean;
  /** TODO: Future — set true while profile is syncing (e.g. refetch in background). */
  isProfileSyncing: boolean;
  /** TODO: Future — set true while settings are syncing (e.g. refetch in background). */
  isSettingsSyncing: boolean;

  // Actions
  setProfile: (profile: Driver) => void;
  setSettings: (settings: DriverSettings | null) => void;
  syncProfile: (profile: Partial<Driver>) => void;
  syncSettings: (settings: Partial<DriverSettings>) => void;
  clear: () => void;
}

/**
 * Driver Store
 *
 * Purpose: Centralized state management for current vendor data.
 * Persisted to AsyncStorage so vendor context survives app restarts.
 *
 * 3-Tier Sync Strategy (matches web pattern in lib/api/account.query.ts):
 * 1. Optimistic update to Zustand (instant UI)
 * 2. API call to server
 * 3. Update React Query cache on success
 */
export const useDriverStore = create<DriverState>()(
  devtools(
    persist(
      (set) => ({
        // Initial state
        profile: null,
        settings: null,
        isInitialized: false,
        isProfileSyncing: false,
        isSettingsSyncing: false,

        // Set complete profile (from API fetch)
        setProfile: (profile) => {
          set({ profile, isInitialized: true });
        },

        // Set complete settings (from API fetch)
        setSettings: (settings) => {
          set({ settings });
        },

        // Sync profile updates (merge with existing data — optimistic)
        syncProfile: (profile) => {
          set((state) => ({
            profile: state.profile ? { ...state.profile, ...profile } : null,
          }));
        },

        // Sync settings updates (merge with existing data — optimistic)
        syncSettings: (settings) => {
          set((state) => ({
            settings: state.settings
              ? { ...state.settings, ...settings }
              : (settings as DriverSettings),
          }));
        },

        // Clear store (logout or vendor switch)
        clear: () => {
          set({
            profile: null,
            settings: null,
            isInitialized: false,
            isProfileSyncing: false,
            isSettingsSyncing: false,
          });
        },
      }),
      {
        name: "vendor-storage",
        storage: createJSONStorage(() => AsyncStorage),
        partialize: (state) => ({
          profile: state.profile,
          settings: state.settings,
          isInitialized: state.isInitialized,
        }),
      },
    ),
    { name: "vendor-store" },
  ),
);

// =========================
// SELECTORS (optimized subscriptions)
// =========================

/**
 * Get vendor ID from profile
 */
export const useDriverId = () => useAuth((state) => state.user?.vendor?.id);

/**
 * Get full vendor profile
 */
export const useDriverProfile = () => useDriverStore((state) => state.profile);

/**
 * Get full vendor settings
 */
export const useDriverSettings = () =>
  useDriverStore((state) => state.settings);

/**
 * Get specific profile field
 * Usage: const name = useDriverProfileField("name");
 */
export const useDriverProfileField = <K extends keyof Driver>(
  field: K,
): Driver[K] | undefined => {
  return useDriverStore((state) => state.profile?.[field]);
};

/**
 * Get specific settings field
 * Usage: const businessHours = useDriverSettingsField("businessHours");
 */
export const useDriverSettingsField = <K extends keyof DriverSettings>(
  field: K,
): DriverSettings[K] | undefined => {
  return useDriverStore((state) => state.settings?.[field]);
};

/**
 * Get initialization status
 */
export const useDriverInitialized = () =>
  useDriverStore((state) => state.isInitialized);
```
