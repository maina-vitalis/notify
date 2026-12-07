import { apiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type { InvitationRow } from "../types/invitation.types";

/** Every admin invitation, newest first; stale pending ones come back as expired. */
export async function listInvitations(): Promise<InvitationRow[]> {
  try {
    const res = await apiClient.get<InvitationRow[]>("/admin/invitations");
    return res.data;
  } catch (error) {
    throw toApiError(error, "Failed to load invitations.");
  }
}
