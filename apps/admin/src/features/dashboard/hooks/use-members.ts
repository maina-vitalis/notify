"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMembers,
  updateMemberRole,
  setMemberDepartments,
  getInstitutionDomains,
} from "../api/members.api";
import type { InstitutionRole } from "../types/members.types";
import { useAdminAuthStore } from "@/lib/stores/auth-store";

export function useMembers() {
  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: ["members"],
    queryFn: getMembers,
    enabled: isAuthenticated,
  });
}

export function useUpdateMemberRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      memberId,
      role,
    }: {
      memberId: string;
      role: InstitutionRole;
    }) => updateMemberRole(memberId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}

export function useSetMemberDepartments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      memberId,
      departmentIds,
    }: {
      memberId: string;
      departmentIds: string[];
    }) => setMemberDepartments(memberId, departmentIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      // member counts change
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
  });
}

export function useInstitutionDomains(institutionId?: string | null) {
  return useQuery({
    queryKey: ["institution-domains", institutionId],
    queryFn: () => (institutionId ? getInstitutionDomains(institutionId) : []),
    enabled: Boolean(institutionId),
  });
}
