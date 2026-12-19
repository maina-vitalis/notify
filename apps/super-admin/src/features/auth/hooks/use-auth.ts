"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { useAuthStore, type SuperAdminUser } from "@/lib/stores/auth-store";
import { signInSuperAdmin, signOutSuperAdmin } from "../api/auth.api";

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: signInSuperAdmin,
    onSuccess: (data) => {
      setAuth(data.user);
      queryClient.setQueryData(["currentUser"], data.user);
      router.push("/dashboard");
    },
  });
}

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  return useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const response = await apiClient.get<{ user: SuperAdminUser }>(
        "/auth/me",
      );
      return response.data.user;
    },
    enabled: isAuthenticated,
    initialData: user ?? undefined,
  });
}

/**
 * Signs out on the API first (ending the session cookie), then clears local
 * state. Clearing only the local store would leave the cookie alive, and
 * proxy.ts would keep sending /login back to /dashboard.
 */
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  return async () => {
    try {
      await signOutSuperAdmin();
    } catch {
      // still clear local state: the session may already be gone (401)
    }
    logout();
    queryClient.clear();
    router.replace("/login");
  };
}
