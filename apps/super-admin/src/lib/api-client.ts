import axios from "axios";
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

// Response interceptor: a 401 means the session is gone (expired or revoked),
// so clear the local auth state and do a full navigation to /login. A full
// page load also drops every cached query. redirect() from next/navigation
// only works while rendering, so it can't be used here.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isSignIn = error.config?.url?.includes("/auth/sign-in");
    const onLoginPage =
      typeof window !== "undefined" && window.location.pathname === "/login";

    // a wrong password on the login form is also a 401: let the form show it
    if (error.response?.status === 401 && !isSignIn) {
      useAuthStore.getState().logout();
      if (!onLoginPage) window.location.replace("/login");
    }
    return Promise.reject(error);
  },
);

export default apiClient;
