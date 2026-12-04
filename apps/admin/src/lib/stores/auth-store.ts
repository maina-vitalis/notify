import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  platform_role: "user" | "super_admin";
}

export interface AdminMember {
  id: string;
  role:
    | "admin"
    | "principal"
    | "deputy_principal"
    | "dean"
    | "hod"
    | "trainer"
    | "trainee";
}

export interface AdminInstitution {
  id: string;
  name: string;
  slug: string;
  code: string;
}

interface AdminAuthState {
  user: AdminUser | null;
  member: AdminMember | null;
  institution: AdminInstitution | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;

  setAuth: (payload: {
    user: AdminUser;
    member: AdminMember | null;
    institution: AdminInstitution | null;
  }) => void;
  setHasHydrated: (state: boolean) => void;

  logout: () => void;
}

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      user: null,
      member: null,
      institution: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setAuth: ({ institution, member, user }) => {
        set({
          user,
          member,
          institution,
          isAuthenticated: true,
        });
      },

      setHasHydrated: (hydrated) => {
        set({ _hasHydrated: hydrated });
      },

      logout: () => {
        set({
          institution: null,
          isAuthenticated: false,
          member: null,
          user: null,
        });
      },
    }),

    {
      name: "institution_admin_auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        member: state.member,
        institution: state.institution,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
