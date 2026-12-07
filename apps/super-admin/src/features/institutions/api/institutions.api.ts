import { apiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type {
  InstitutionRow,
  ProvisionInstitutionPayload,
  ProvisionInstitutionResponse,
  SettableInstitutionStatus,
} from "../types/institution.types";

/**
 * Provisions a new TVET institution via the backend API.
 * Creates an institution profile and issues an invitation to the administrator.
 */
export async function provisionInstitution(
  payload: ProvisionInstitutionPayload,
): Promise<ProvisionInstitutionResponse> {
  try {
    const res = await apiClient.post<ProvisionInstitutionResponse>(
      "/institutions/provision",
      payload,
    );
    return res.data;
  } catch (error) {
    throw toApiError(error, "Failed to provision institution.");
  }
}

/** Every institution with its member count and admin email. */
export async function listInstitutions(): Promise<InstitutionRow[]> {
  try {
    const res = await apiClient.get<InstitutionRow[]>("/admin/institutions");
    return res.data;
  } catch (error) {
    throw toApiError(error, "Failed to load institutions.");
  }
}

/** Activates, suspends or closes an institution; suspend/close also signs out its members. */
export async function updateInstitutionStatus(
  id: string,
  status: SettableInstitutionStatus,
): Promise<Pick<InstitutionRow, "id" | "status">> {
  try {
    const res = await apiClient.patch<Pick<InstitutionRow, "id" | "status">>(
      `/admin/institutions/${id}/status`,
      { status },
    );
    return res.data;
  } catch (error) {
    throw toApiError(error, "Failed to update institution status.");
  }
}
