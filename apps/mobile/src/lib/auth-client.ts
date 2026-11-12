import { useMobileAuthStore } from "./stores/auth-store";

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

export const authClient = {
  get token() {
    return useMobileAuthStore.getState().accessToken;
  },
  get user() {
    return useMobileAuthStore.getState().user;
  },
  logout: () => useMobileAuthStore.getState().logout(),
};
