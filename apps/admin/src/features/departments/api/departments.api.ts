import { apiClient } from "@/lib/api-client";
import type { Department, DepartmentPayload } from "../types/departments.types";

type DepartmentMutationResponse = {
  success: boolean;
  message: string;
  department: Department;
};

/**
 * Fetches all departments of the authenticated admin's institution.
 */
export async function getDepartments(): Promise<Department[]> {
  const response = await apiClient.get<Department[]>("/departments");
  return response.data;
}

export async function createDepartment(
  payload: DepartmentPayload,
): Promise<DepartmentMutationResponse> {
  const response = await apiClient.post<DepartmentMutationResponse>(
    "/departments",
    payload,
  );
  return response.data;
}

export async function updateDepartment(
  departmentId: string,
  payload: Partial<DepartmentPayload>,
): Promise<DepartmentMutationResponse> {
  const response = await apiClient.patch<DepartmentMutationResponse>(
    `/departments/${departmentId}`,
    payload,
  );
  return response.data;
}

export async function deleteDepartment(
  departmentId: string,
): Promise<{ success: boolean; message: string }> {
  const response = await apiClient.delete<{
    success: boolean;
    message: string;
  }>(`/departments/${departmentId}`);
  return response.data;
}
