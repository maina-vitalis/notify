import { mobileApiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type { InstitutionLookupResponse } from "../types";

/**
 * Resolves the institution for an email domain and lists its departments,
 * so a new member can pick their department while registering.
 */
export async function lookupInstitution(
  email: string,
): Promise<InstitutionLookupResponse> {
  try {
    const res = await mobileApiClient.get<InstitutionLookupResponse>(
      "/institutions/lookup",
      { params: { email: email.trim() } },
    );
    return res.data;
  } catch (error) {
    throw toApiError(
      error,
      "Unable to find your institution. Please check your email address.",
    );
  }
}
