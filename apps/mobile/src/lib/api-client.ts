import axios from "axios";
import { useMobileAuthStore } from "./zustand-store/auth-store";

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

export const mobileApiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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
  (error) => {
    if (error.response?.status === 401) {
      useMobileAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);
