import { env } from "@/config/env";
import axios, { AxiosError } from "axios";

const logAxios = (...args: any[]) => {
  // log("🍟 WS START>>>>>>>>>>", args, "🍟 WS END>>>>>>>>>>");
};

const API_BASE_URL = env.APP_API_URL;
const SHOULD_LOG = __DEV__; // Only log in development

type FailedQueue = {
  resolve: (value?: unknown) => void;
  reject: (error?: unknown) => void;
};
// Token refresh state management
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

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor to add auth token and log request data
apiClient.interceptors.request.use(
  async (config) => {
    // TODO: Verify TOken Inventory system and a proper implementation
    // Import auth store dynamically to avoid circular dependencies
    const { useAuth } = await import("@/stores/auth-store");
    const token = useAuth.getState().token;

    // Skip token refresh interceptor for refresh requests
    const skipInterceptor = config.headers?.["X-Skip-Interceptor"];

    if (token && !skipInterceptor) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (SHOULD_LOG) {
      logAxios("🔄 Request:", {
        url: `${config.method?.toUpperCase()} 🌐 ${config.baseURL}${config.url}`,
        data: config.data,
        hasAuth: !!token,
        // method: `${config.method?.toUpperCase()}`,
        // headers: config.headers,
      });
    }

    return config;
  },
  (error) => {
    log("🚨 Request Error:", error);
    return Promise.reject(error);
  },
);

// Response interceptor with token refresh logic
apiClient.interceptors.response.use(
  (response) => {
    if (SHOULD_LOG) {
      logAxios("✅ Response:", {
        url: `${response.status} ♻ ${response.config.baseURL}${response.config.url}`,
        // status: `${response.status}`,
        // data: response.data,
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
    const originalRequest = error.config as any;

    if (SHOULD_LOG) {
      log("❌ Response Error:", {
        url: originalRequest.baseURL + originalRequest?.url,
        status: error.response?.status,
        message: error.message,
        data: error.response?.data,
      });
    }

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Skip token refresh for refresh endpoint itself
      if (originalRequest.headers?.["X-Skip-Interceptor"]) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Wait for the current refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // TODO: Use a better strategy
        // Import auth store dynamically
        const { useAuth } = await import("@/stores/auth-store");
        const success = await useAuth.getState().refreshAccessToken();

        if (success) {
          const newToken = useAuth.getState().token;

          if (newToken) {
            // Update the failed request with new token
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            processQueue(null, newToken);

            // Retry the original request
            return apiClient(originalRequest);
          }
        }

        throw new Error("Token refresh failed");
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
