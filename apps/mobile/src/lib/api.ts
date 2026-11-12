import { Platform } from "react-native";
import { API_URL } from "./auth-client";
import { useMobileAuthStore } from "./stores/auth-store";

export async function apiFetch(path: string, init: RequestInit = {}) {
  const token = useMobileAuthStore.getState().accessToken;

  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: init.credentials ?? (Platform.OS === "web" ? "include" : "omit"),
  });
}
