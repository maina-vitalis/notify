import { useAuthStore } from "@/lib/stores/auth-store";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const authClient = {
  get token() {
    return useAuthStore.getState().accessToken;
  },
  get user() {
    return useAuthStore.getState().user;
  },
  useSession: () => {
    const user = useAuthStore((s) => s.user);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    return {
      data: user ? { user } : null,
      isPending: false,
      isAuthenticated,
    };
  },
  signOut: async () => {
    useAuthStore.getState().logout();
  },
  logout: () => useAuthStore.getState().logout(),
};
