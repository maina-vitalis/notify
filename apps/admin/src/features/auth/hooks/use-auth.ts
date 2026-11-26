"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import { useRouter } from "next/navigation";
import {
  acceptInvitation,
  AcceptInvitePayload,
  getInvitationDetails,
  LoginPayload,
  signInAdmin,
} from "../api/auth.api";
import { apiClient } from "@/lib/api-client";

export function useAdminLogin() {
  const setAuth = useAdminAuthStore((s) => s.setAuth);
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginPayload) => {
      const data = await signInAdmin(credentials);

      if (!data.member || data.member.role !== "admin") {
        throw new Error(
          "Access denied. Only institution administrators and staff can access this portal.",
        );
      }

      return data;
    },

    onSuccess: (data) => {
      setAuth({
        user: data.user,
        member: data.member,
        institution: data.institution,
      });

      queryClient.setQueryData(["currentUser"], {
        user: data.user,
        member: data.member,
        institution: data.institution,
      });
      router.push("/dashboard");
    },
  });
}

//hook for accepting invitation
export function useAcceptInvitation() {
  const router = useRouter();
  return useMutation({
    mutationFn: (payload: AcceptInvitePayload) => acceptInvitation(payload),
    onSuccess: () => {
      router.push("/login?accepted=true");
    },
  });
}

// hook to query the invitation details on the invite page
export function useInvitationDetails(token: string | null) {
  return useQuery({
    queryKey: ["invitation", token],
    queryFn: () => (token ? getInvitationDetails(token) : null),
    enabled: Boolean(token), // gets executed only when the token is available
  });
}

//reading the curret authenticated profile from auth/me
export const useCurrentUser = () => {
  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated);
  const user = useAdminAuthStore((s) => s.user);

  return useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const res = await apiClient.get<{
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        user: any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        member: any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        institution: any;
      }>("/auth/me");

      return res.data;
    },

    enabled: isAuthenticated,
    initialData: user ? { user, member: null, institution: null } : undefined,
  });
};

// log out hook
export function useAdminLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAdminAuthStore((s) => s.logout);

  return () => {
    logout();
    queryClient.clear();
    router.push("/login");
  };
}
