/**
 * Module: axios-instance (apiClient)
 * Role: HTTP client with auth header injection and 401 refresh retry.
 * Tokens: read/write via token-manager only — never import auth-store.
 */

import {
  getAccessToken,
  refreshAccessToken,
} from "@/@package/shared/lib/auth/token-manager";
import { env } from "@/config/env";
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const logAxios = (...args: unknown[]) => {
  // log("🍟 AXIOS >>>>>>>>>>", args, "🍟 WS END>>>>>>>>>>");
};

const API_BASE_URL = env.APP_API_URL;
const SHOULD_LOG = __DEV__;
const REFRESH_QUEUE_TIMEOUT_MS = 15_000;

type FailedQueue = {
  resolve: (value?: unknown) => void;
  reject: (error?: unknown) => void;
};

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  /** Skip Bearer injection (public routes). Refresh uses token-manager directly. */
  skipAuth?: boolean;
  _retry?: boolean;
};

let isRefreshing = false;
let failedQueue: FailedQueue[] = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

function setAuthorizationHeader(config: RetryableRequestConfig, token: string) {
  if (typeof config.headers.set === "function") {
    config.headers.set("Authorization", `Bearer ${token}`);
    return;
  }

  config.headers = config.headers ?? {};
  config.headers.Authorization = `Bearer ${token}`;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// --- Request: attach Bearer from token-manager ---
apiClient.interceptors.request.use(
  async (config) => {
    const requestConfig = config as RetryableRequestConfig;
    let hasAuth = false;

    if (!requestConfig.skipAuth) {
      const token = await getAccessToken();
      if (token) {
        setAuthorizationHeader(requestConfig, token);
        hasAuth = true;
      }
    }

    if (SHOULD_LOG) {
      logAxios("request", {
        url: `${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
        hasAuth,
      });
    }

    return requestConfig;
  },
  (error) => Promise.reject(error),
);

// --- Response: 401 → single refresh + queue concurrent waiters ---
apiClient.interceptors.response.use(
  (response) => {
    if (SHOULD_LOG) {
      logAxios("response", {
        status: response.status,
        url: `${response.config.baseURL}${response.config.url}`,
      });
    }

    return response;
  },
  async (err: AxiosError<any>) => {
    const error = {
      ...err,
      _message: err.message,
      message: err.response?.data?.message || err.message,
    };
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (SHOULD_LOG && originalRequest) {
      logAxios("error", {
        url: `${originalRequest.baseURL ?? ""}${originalRequest.url ?? ""}`,
        status: error.response?.status,
        message: error.message,
      });
    }

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.skipAuth
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // NOTE: Queued requests wait for in-flight refresh; timeout avoids hung promises.
      return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          reject(new Error("Token refresh queue timed out"));
        }, REFRESH_QUEUE_TIMEOUT_MS);

        failedQueue.push({
          resolve: (token) => {
            clearTimeout(timeoutId);
            resolve(token);
          },
          reject: (queueError) => {
            clearTimeout(timeoutId);
            reject(queueError);
          },
        });
      })
        .then((token) => {
          setAuthorizationHeader(originalRequest, token as string);
          return apiClient(originalRequest);
        })
        .catch((queueError) => Promise.reject(queueError));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();

      if (newToken) {
        setAuthorizationHeader(originalRequest, newToken);
        processQueue(null, newToken);
        return apiClient(originalRequest);
      }

      throw new Error("Token refresh failed");
    } catch (refreshError) {
      processQueue(refreshError as Error, null);
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);
