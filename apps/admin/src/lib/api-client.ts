// apps/admin/src/lib/api-client.ts
import axios from "axios";
import { useAdminAuthStore } from "./stores/auth-store";

export const apiClient = axios.create({
  // Versioned REST base: every API route lives under /api/v1
  baseURL: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/v1`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// 2. Response Interceptor: Catches 401s, purges credentials, and redirects to login
// we need to implement refresh tokens
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAdminAuthStore.getState().logout();
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login")
      ) {
        // Outside React there is no router; a full reload also clears the query cache
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
