import { apiClient } from "@/lib/api-client";
import {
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

//sign in using the school admin using the api
export async function signInAdmin(
  payload: LoginPayload,
): Promise<LoginResponse> {
  try {
    const response = await apiClient.post<LoginResponse>(
      "/auth/login",
      payload,
    );
    return response.data;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Invalid email or password.";
    throw new Error(message);
  }
}

// fetch the invitation details
export async function getInvitationDetails(token: string) {
  try {
    const response = await apiClient.get<InvitationDetails>(
      "/institutions/invitation",
      {
        params: { token },
      },
    );
    return response.data;
  } catch {
    return null;
  }
}

// accept invitation
export async function acceptInvitation(payload: AcceptInvitePayload) {
  try {
    const response = await apiClient.post(
      "/institutions/accept-invitation",
      payload,
    );
    return response.data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Failed to accept invitation.";
    throw new Error(message);
  }
}
