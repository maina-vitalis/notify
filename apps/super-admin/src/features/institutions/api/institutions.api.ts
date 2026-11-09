import { apiClient } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type {
  ProvisionInstitutionPayload,
  ProvisionInstitutionResponse,
} from "../types/institution.types";

/**
 * Provisions a new TVET institution via the backend API.
 * Creates an organization, institution profile, and issues an invitation to the administrator.
 */
export async function provisionInstitution(
  payload: ProvisionInstitutionPayload,
): Promise<ProvisionInstitutionResponse> {
  try {
    return await apiClient.post<ProvisionInstitutionResponse>(
      "/institutions/provision",
      payload,
    );
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      // Format standard backend error messages
      if (error.status === 409 || error.message.toLowerCase().includes("duplicate")) {
        throw new Error(
          "An institution or organization with this slug or code already exists.",
        );
      }
      if (error.status === 400) {
        throw new Error(
          error.message || "Invalid institution data. Please review the form fields.",
        );
      }
      if (error.status === 401 || error.status === 403) {
        throw new Error(
          "Access denied. Only Super Administrators can provision institutions.",
        );
      }
      throw new Error(error.message || "Failed to provision institution.");
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("An unexpected error occurred while provisioning the institution.");
  }
}
