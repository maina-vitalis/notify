import { apiClient } from "@/lib/api-client";
import type {
  InstitutionDomain,
  InstitutionMember,
  InstitutionRole,
} from "../types/members.types";

/**
 * Fetches all members belonging to the authenticated admin's institution.
 */
export async function getMembers(): Promise<InstitutionMember[]> {
  const response = await apiClient.get<InstitutionMember[]>("/members");
  return response.data;
}

/**
 * Promotes or updates a member's role within the institution.
 */
export async function updateMemberRole(
  memberId: string,
  role: InstitutionRole,
): Promise<{ success: boolean; message: string; member: InstitutionMember }> {
  const response = await apiClient.patch<{
    success: boolean;
    message: string;
    member: InstitutionMember;
  }>(`/members/${memberId}/role`, { role });
  return response.data;
}

/**
 * Replaces the departments a member belongs to.
 */
export async function setMemberDepartments(
  memberId: string,
  departmentIds: string[],
): Promise<{ success: boolean; message: string }> {
  const response = await apiClient.put<{ success: boolean; message: string }>(
    `/members/${memberId}/departments`,
    { departmentIds },
  );
  return response.data;
}

/**
 * Fetches registered email domains for an institution.
 */
export async function getInstitutionDomains(
  institutionId: string,
): Promise<InstitutionDomain[]> {
  const response = await apiClient.get<InstitutionDomain[]>(
    `/institutions/${institutionId}/domains`,
  );
  return response.data;
}
