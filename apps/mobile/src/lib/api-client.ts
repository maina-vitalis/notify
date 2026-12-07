import { AxiosError, InternalAxiosRequestConfig, create } from "axios";
import { useMobileAuthStore } from "./zustand-store/auth-store";
import { clearLocalSession } from "./session";

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

// Versioned REST base: every API route lives under /api/v1
export const API_BASE_URL = `${API_URL}/api/v1`;

export const mobileApiClient = create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate bare Axios instance for refresh calls so interceptors don't loop
const refreshClient = create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Single-flight lock so parallel 401s only trigger ONE refresh request
let refreshPromise: Promise<string> | null = null;

// Request interceptor: attach Bearer token from Zustand store
mobileApiClient.interceptors.request.use(
  (config) => {
    const token = useMobileAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: automatically logout on 401
mobileApiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    // a 401 from sign-in (wrong password) or from refresh itself must not trigger a refresh
    if (
      originalRequest.url === "/auth/token" ||
      originalRequest.url?.includes("/auth/token/refresh")
    ) {
      return Promise.reject(error);
    }

    try {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const { refreshToken, setTokens } = useMobileAuthStore.getState();

          if (!refreshToken) {
            await clearLocalSession();
            throw new Error("No refresh token available");
          }

          try {
            const { data } = await refreshClient.post<{
              accessToken: string;
              refreshToken: string;
            }>("/auth/token/refresh", { refreshToken });

            await setTokens(data.accessToken, data.refreshToken);
            return data.accessToken;
          } catch (refreshError) {
            await clearLocalSession();
            throw refreshError;
          } finally {
            refreshPromise = null;
          }
        })();
      }

      const newAccessToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return mobileApiClient(originalRequest);
    } catch (error) {
      return Promise.reject(error);
    }
  },
);
