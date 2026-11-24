import { create } from "zustand";
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from "zustand/middleware";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { tokenStorage } from "../token-storage/token-storage";

const secureStorageAdapter: StateStorage = {
  getItem: async (name) => {
    if (Platform.OS === "web") {
      return typeof window !== "undefined" ? localStorage.getItem(name) : null;
    }
    return SecureStore.getItemAsync(name);
  },
  setItem: async (name, value) => {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        localStorage.setItem(name, value);
      }
      return;
    }
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name) => {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        localStorage.removeItem(name);
      }
      return;
    }
    await SecureStore.deleteItemAsync(name);
  },
};

export interface MobileUser {
  id: string;
  name: string;
  email: string;
  platformRole: "user" | "super_admin";
}

export interface MobileMember {
  id: string;
  role: string;
}

export interface MobileInstitution {
  id: string;
  name: string;
  code: string;
}

interface AuthState {
  user: MobileUser | null;
  member: MobileMember | null;
  institution: MobileInstitution | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  pushToken: string | null;
  hasHydrated: boolean;

  setAuth: (payload: {
    user: MobileUser;
    member: MobileMember | null;
    institution: MobileInstitution | null;
    accessToken: string;
    refreshToken: string;
  }) => Promise<void>;

  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  hydrateTokens: () => Promise<void>;
  setPushToken: (token: string | null) => void;
  setHasHydrated: (state: boolean) => void;
  logout: () => Promise<void>;
}

export const useMobileAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      member: null,
      institution: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      pushToken: null,
      hasHydrated: false,

      setAuth: async ({
        user,
        member,
        institution,
        accessToken,
        refreshToken,
      }) => {
        await tokenStorage.setTokens(accessToken, refreshToken);
        set({
          user,
          member,
          institution,
          accessToken,
          refreshToken,
          isAuthenticated: true,
        });
      },

      setTokens: async (accessToken, refreshToken) => {
        await tokenStorage.setTokens(accessToken, refreshToken);
        set({ accessToken, refreshToken, isAuthenticated: true });
      },

      hydrateTokens: async () => {
        try {
          const { accessToken, refreshToken } = await tokenStorage.getTokens();
          set((state) => ({
            accessToken,
            refreshToken,
            isAuthenticated: Boolean(accessToken && refreshToken && state.user),
          }));
        } catch {
          set({
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
          });
        }
      },

      setPushToken: (pushToken) => set({ pushToken }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      logout: async () => {
        await tokenStorage.clearTokens();
        set({
          user: null,
          member: null,
          institution: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          pushToken: null,
        });
      },
    }),
    {
      name: "notify-mobile-auth",
      storage: createJSONStorage(() => secureStorageAdapter),

      // Keep JWTs out of the combined JSON blob so Android SecureStore never hits the 2KB limit
      partialize: (state) => ({
        user: state.user,
        member: state.member,
        institution: state.institution,
        pushToken: state.pushToken,
      }),

      onRehydrateStorage: () => async (state) => {
        try {
          await state?.hydrateTokens();
        } finally {
          state?.setHasHydrated(true);
        }
      },
    },
  ),
);
