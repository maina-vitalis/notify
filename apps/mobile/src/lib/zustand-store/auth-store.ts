import { create } from "zustand";
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from "zustand/middleware";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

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
  isAuthenticated: boolean;
  pushToken: string | null;
  hasHydrated: boolean;

  setAuth: (payload: {
    user: MobileUser;
    member: MobileMember | null;
    institution: MobileInstitution | null;
    accessToken: string;
  }) => void;

  setPushToken: (token: string | null) => void;
  setHasHydrated: (state: boolean) => void;
  logout: () => void;
}

export const useMobileAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      member: null,
      institution: null,
      accessToken: null,
      isAuthenticated: false,
      pushToken: null,
      hasHydrated: false,

      setAuth: ({ user, member, institution, accessToken }) =>
        set({
          user,
          member,
          institution,
          accessToken,
          isAuthenticated: true,
        }),

      setPushToken: (pushToken) => set({ pushToken }),

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      logout: () =>
        set({
          user: null,
          member: null,
          institution: null,
          accessToken: null,
          isAuthenticated: false,
          pushToken: null,
        }),
    }),
    {
      name: "notify-mobile-auth",
      storage: createJSONStorage(() => secureStorageAdapter),

      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
