import { apiClient } from "@/lib/api/client";
import type {
  ProvisionInstitutionPayload,
  ProvisionInstitutionResponse,
} from "../types/institution.types";

/**
 * Provisions a new TVET institution via the backend API.
 * Creates an institution profile and issues an invitation to the administrator.
 */
export async function provisionInstitution(
  payload: ProvisionInstitutionPayload,
): Promise<ProvisionInstitutionResponse> {
  try {
    console.log(payload);
    const res = await apiClient.post<ProvisionInstitutionResponse>(
      "/institutions/provision",
      payload,
    );
    console.log(res, "hello world");
    return res.data;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Failed to provision institution.";
    throw new Error(message);
  }
}
