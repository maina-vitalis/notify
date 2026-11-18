"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api/client";
import { useAuthStore, type SuperAdminUser } from "@/lib/stores/auth.store";
import { signInSuperAdmin } from "../api/auth.api";

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: signInSuperAdmin,
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken);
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

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  return () => {
    logout();
    queryClient.clear();
    router.push("/login");
  };
}
