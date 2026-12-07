import { apiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type { ListUsersParams, UsersPage } from "../types/user.types";

/** One page of users across all institutions, filtered by search and institution. */
export async function listUsers(params: ListUsersParams): Promise<UsersPage> {
  try {
    const res = await apiClient.get<UsersPage>("/admin/users", { params });
    return res.data;
  } catch (error) {
    throw toApiError(error, "Failed to load users.");
  }
}
