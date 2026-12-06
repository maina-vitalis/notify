import type {
  AdminInstitution,
  AdminMember,
  AdminUser,
} from "@/lib/stores/auth-store";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: AdminUser;
  member: AdminMember | null;
  institution: AdminInstitution | null;
  accessToken: string;
  refreshToken?: string;
}

export interface InvitationDetails {
  email: string;
  role: string;
  institutionName: string;
  institutionSlug: string;
  expiresAt: string;
}

export interface AcceptInvitePayload {
  name: string;
  password: string;
  token: string;
}

export interface PasswordResetResponse {
  success: boolean;
  message: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
}
