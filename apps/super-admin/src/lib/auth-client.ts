import { useAuthStore } from "./stores/auth.store";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const authClient = {
  get token() {
    return useAuthStore.getState().accessToken;
  },
  get user() {
    return useAuthStore.getState().user;
  },
  logout: () => useAuthStore.getState().logout(),
};
