/**
 * Module: token-manager
 * Role: Single source for JWT storage (memory + SecureStore), expiry, and refresh.
 * Consumers: axios-instance, auth-store (login/logout), websocket-provider.
 *
 * Auth-store holds user/session UI only — never import auth-store here.
 */

import { log } from "@/@package/shared/lib/utils";
import { env } from "@/config/env";
import axios, { AxiosError } from "axios";
import { decode as base64Decode } from "base-64";
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "delivo.accessToken";
const REFRESH_TOKEN_KEY = "delivo.refreshToken";

/** 60s buffer before JWT exp — used for proactive refresh hooks. */
const EXPIRY_BUFFER_MS = 60_000;

// --- In-memory cache (hot path after first read) ---
let memoryAccessToken: string | null = null;
let memoryRefreshToken: string | null = null;
let memoryTokenExpiry: number | null = null;

// NOTE: Single-flight loaders — parallel cold-start requests share one SecureStore read.
let accessLoadPromise: Promise<string | null> | null = null;
let refreshLoadPromise: Promise<string | null> | null = null;
let refreshInFlight: Promise<string | null> | null = null;

// --- App hooks (registered once from AuthSessionSetup) ---
// let onSessionExpired: (() => void) | null = null;

// REFRESH: Bare axios — no interceptors, so refresh never triggers a 401 retry loop.
const refreshClient = axios.create({
  baseURL: env.APP_API_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

function decodeTokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(base64Decode(token.split(".")[1]));
    return payload.exp * 1000;
  } catch {
    return null;
  }
}

function syncAccessTokenExpiry(accessToken: string) {
  memoryTokenExpiry = decodeTokenExpiry(accessToken);
}

// /** CONTRACT: Call once at app root — clears session UI and navigates to login. */
// export function setOnSessionExpired(callback: () => void) {
//   onSessionExpired = callback;
// }

export async function setTokens(tokens: {
  accessToken: string;
  refreshToken: string;
}): Promise<void> {
  memoryAccessToken = tokens.accessToken;
  memoryRefreshToken = tokens.refreshToken;
  syncAccessTokenExpiry(tokens.accessToken);
  accessLoadPromise = null;
  refreshLoadPromise = null;

  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

export async function clearTokens(): Promise<void> {
  memoryAccessToken = null;
  memoryRefreshToken = null;
  memoryTokenExpiry = null;
  accessLoadPromise = null;
  refreshLoadPromise = null;

  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY).catch(() => undefined),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => undefined),
  ]);
}

async function loadAccessTokenFromSecureStore(): Promise<string | null> {
  if (!accessLoadPromise) {
    accessLoadPromise = SecureStore.getItemAsync(ACCESS_TOKEN_KEY)
      .then((token) => {
        memoryAccessToken = token;
        if (token) syncAccessTokenExpiry(token);
        return token;
      })
      .finally(() => {
        accessLoadPromise = null;
      });
  }

  return accessLoadPromise;
}

async function loadRefreshTokenFromSecureStore(): Promise<string | null> {
  if (!refreshLoadPromise) {
    refreshLoadPromise = SecureStore.getItemAsync(REFRESH_TOKEN_KEY)
      .then((token) => {
        memoryRefreshToken = token;
        return token;
      })
      .finally(() => {
        refreshLoadPromise = null;
      });
  }

  return refreshLoadPromise;
}

/** Memory first, then SecureStore (lazy — no Zustand hydration required). */
export async function getAccessToken(): Promise<string | null> {
  if (memoryAccessToken) return memoryAccessToken;
  return loadAccessTokenFromSecureStore();
}

export async function getRefreshToken(): Promise<string | null> {
  if (memoryRefreshToken) return memoryRefreshToken;
  return loadRefreshTokenFromSecureStore();
}

export function isAccessTokenExpired(): boolean {
  if (!memoryTokenExpiry) return true;
  return Date.now() >= memoryTokenExpiry - EXPIRY_BUFFER_MS;
}

function isNetworkError(error: AxiosError): boolean {
  return (
    !error.response ||
    error.code === "ERR_NETWORK" ||
    error.message === "Network Error"
  );
}

/**
 * Refresh access token via POST /auth/refresh-token.
 * Returns new access token string for immediate retry, or null on failure.
 *
 * REFRESH: Network error → null (session kept). 401/403 → clearTokens + onSessionExpired.
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    const refreshToken = await getRefreshToken();

    if (!refreshToken) {
      await clearTokens();
      return null;
    }

    log("Refreshing access token…");

    try {
      const response = await refreshClient.post("/auth/refresh-token", {
        refreshToken,
      });

      const tokens = response.data?.data;
      const accessToken = tokens?.accessToken as string | undefined;
      const newRefreshToken = tokens?.refreshToken as string | undefined;

      if (!accessToken || !newRefreshToken) {
        throw new Error("Invalid refresh token response");
      }

      await setTokens({ accessToken, refreshToken: newRefreshToken });
      log("Access token refreshed");

      return accessToken;
    } catch (error: unknown) {
      const axiosError = error as AxiosError;
      const message =
        axiosError instanceof Error ? axiosError.message : "Refresh failed";
      log("Token refresh failed:", message);

      if (isNetworkError(axiosError)) {
        return null;
      }

      const status = axiosError.response?.status;
      if (status === 401 || status === 403) {
        await clearTokens();
        // onSessionExpired?.();
      }

      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}
