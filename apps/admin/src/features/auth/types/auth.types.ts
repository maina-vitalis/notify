import type { LoginSchemaType } from "../schemas/login.schema";
import type { AcceptInviteSchemaType } from "../schemas/accept-invite.schema";

export type AdminLoginCredentials = LoginSchemaType;
export type AcceptInviteValues = AcceptInviteSchemaType;

export interface AuthState {
  isLoading: boolean;
  error?: string | null;
  success?: boolean;
}

export interface InvitationDetails {
  id: string;
  email: string;
  role: string;
  organizationId: string;
  organizationName?: string;
  expiresAt: string | Date;
  status: "pending" | "accepted" | "rejected" | "canceled";
  inviterEmail?: string;
}
