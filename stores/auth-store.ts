/**
 * Module: auth-store
 * Role: Persisted user/session UI state (who is logged in, onboarding flags).
 * Tokens: delegated entirely to token-manager — do not store JWTs here.
 *
 * Login/logout call setTokens/clearTokens; axios refresh never touches this store.
 * App-specific auth (guest mode, vendor RBAC context) lives in each app's use-auth-* hook.
 */

import {
  clearTokens,
  setTokens,
} from "@/@package/shared/lib/auth/token-manager";
import type { User } from "@/@package/shared/types/schema";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthState {
  isAuthenticated: boolean;
  isOnboarded: boolean;
  user: User | null;

  login: (
    user: User,
    tokens: { accessToken: string; refreshToken: string },
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  setOnboarded: (isOnboarded: boolean) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      isOnboarded: false,
      user: null,

      login: async (
        user: User,
        tokens: { accessToken: string; refreshToken: string },
      ) => {
        await setTokens(tokens);

        set({
          isAuthenticated: true,
          isOnboarded: true,
          user,
        });
      },

      logout: async () => {
        await clearTokens();

        set({
          isAuthenticated: false,
          user: null,
        });
      },

      updateUser: (updates: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...updates },
          });
        }
      },

      setOnboarded: (isOnboarded: boolean) => {
        set({ isOnboarded });
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // NOTE: JWTs live in SecureStore via token-manager — persist user/flags only.
      partialize: (state) => ({
        isOnboarded: state.isOnboarded,
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    },
  ),
);

// Future Implementation

// - **Optimistic UI Updates**: Instantly merges `profile`/`settings` updates in Zustand.
// - **3-Tier Sync**: Zustand → API → React Query cache (syncProfile/syncSettings).
// - **Sync Flags**: `isProfileSyncing`/`isSettingsSyncing` (future background refetch).
