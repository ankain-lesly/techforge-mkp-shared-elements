/**
 * Module: AuthSessionSetup
 * Role: Wire token-manager session callbacks to drive UI (logout + login redirect).
 * Mount once in app/_layout.tsx inside RootProviders.
 */

import { setOnSessionExpired } from "@/@package/shared/lib/auth/token-manager";
import { useAuth } from "@/@package/shared/stores/auth-store";
import { router } from "expo-router";
import { useEffect } from "react";

export function AuthSessionSetup() {
  useEffect(() => {
    // CONTRACT: Invoked after clearTokens when refresh token is invalid (401/403).
    setOnSessionExpired(() => {
      void (async () => {
        await useAuth.getState().logout();
        router.replace("/(auth)/login");
      })();
    });
  }, []);

  return null;
}
