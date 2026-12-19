import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface SuperAdminUser {
  id: string;
  name: string;
  email: string;
  platformRole: "super_admin" | "user";
}

/**
 * Who is signed in, for the UI only. The credential is the API's HTTP-only
 * session cookie, which scripts can't read, so nothing secret is kept here.
 */
interface AuthState {
  user: SuperAdminUser | null;
  isAuthenticated: boolean;
  setAuth: (user: SuperAdminUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      setAuth: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "super-admin-auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      // v0 also stored the access token: drop it from browsers that kept one
      version: 1,
      migrate: (persisted) => {
        const { user = null, isAuthenticated = false } = (persisted ??
          {}) as Partial<AuthState>;
        return { user, isAuthenticated };
      },
    },
  ),
);
