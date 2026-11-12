import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface SuperAdminUser {
  id: string;
  name: string;
  email: string;
  platformRole: 'super_admin' | 'user';
}

interface AuthState {
  user: SuperAdminUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: SuperAdminUser, accessToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      setAuth: (user, accessToken) =>
        set({
          user,
          accessToken,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'super-admin-auth-storage',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
