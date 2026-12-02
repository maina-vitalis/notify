"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment,
} from "../api/departments.api";
import type { DepartmentPayload } from "../types/departments.types";
import { useAdminAuthStore } from "@/lib/stores/auth-store";

export function useDepartments() {
  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: ["departments"],
    queryFn: getDepartments,
    enabled: isAuthenticated,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DepartmentPayload) => createDepartment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      departmentId,
      payload,
    }: {
      departmentId: string;
      payload: Partial<DepartmentPayload>;
    }) => updateDepartment(departmentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      // member rows embed department names
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (departmentId: string) => deleteDepartment(departmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}
