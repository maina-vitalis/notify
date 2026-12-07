"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listInstitutions,
  provisionInstitution,
  updateInstitutionStatus,
} from "../api/institutions.api";
import type { SettableInstitutionStatus } from "../types/institution.types";

/** All institutions for the console table. */
export function useInstitutions() {
  return useQuery({
    queryKey: ["admin", "institutions"],
    queryFn: listInstitutions,
  });
}

/** Changes an institution's status, then refreshes every console query. */
export function useUpdateInstitutionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: SettableInstitutionStatus;
    }) => updateInstitutionStatus(id, status),

    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });
}

/** Creates a pending institution and emails its first admin an invite. */
export function useProvisionInstitution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: provisionInstitution,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });
}
