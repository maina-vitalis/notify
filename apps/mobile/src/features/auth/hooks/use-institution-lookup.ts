import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { lookupInstitution } from "../api";
import type { InstitutionLookupResponse } from "../types";

export function useInstitutionLookup(
  options?: UseMutationOptions<InstitutionLookupResponse, Error, string>,
) {
  return useMutation({
    mutationFn: (email: string) => lookupInstitution(email),
    ...options,
  });
}
