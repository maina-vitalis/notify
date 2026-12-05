import axios from "axios";
import { redirect } from "next/navigation";
import { useAuthStore } from "./stores/auth-store";

/**
 * Simple, centralized Axios API client for the Super Admin application.
 * Automatically injects the Bearer token from the Zustand auth store
 * and handles 401 unauthorized errors by redirecting to /login.
 */
export const apiClient = axios.create({
  // Same-origin: next.config.ts forwards /api/* to the real API, so the
  // session cookie is stored on this domain (see rewrites())
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,  
});

// Request interceptor: attach bearer token from Zustand store
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: automatically logout on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      redirect("/login");
    }
    return Promise.reject(error);
  },
);

export default apiClient;
