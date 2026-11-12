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
      setAuth: (user, accessToken) => {
        if (typeof document !== 'undefined') {
          document.cookie = `auth_token=${accessToken}; path=/; max-age=86400; SameSite=Lax`;
          document.cookie = `better-auth.session_token=; path=/; max-age=0`;
        }
        set({
          user,
          accessToken,
          isAuthenticated: true,
        });
      },
      logout: () => {
        if (typeof document !== 'undefined') {
          document.cookie = `auth_token=; path=/; max-age=0`;
          document.cookie = `better-auth.session_token=; path=/; max-age=0`;
        }
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'super-admin-auth-storage',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
