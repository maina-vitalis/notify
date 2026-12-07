import type { MemberRole } from "@/features/users/types/user.types";

export type InvitationStatus = "pending" | "accepted" | "revoked" | "expired";

/** One row of GET /admin/invitations; a stale pending invite arrives as "expired". */
export interface InvitationRow {
  id: string;
  email: string;
  role: MemberRole;
  status: InvitationStatus;
  createdAt: string;
  expiresAt: string;
  institutionId: string;
  institutionName: string;
}
