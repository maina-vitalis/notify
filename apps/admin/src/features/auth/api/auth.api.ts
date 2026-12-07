import { apiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type {
  AcceptInvitePayload,
  InvitationDetails,
  LoginPayload,
  LoginResponse,
  PasswordResetResponse,
  ResetPasswordPayload,
} from "../types/auth.types";

//sign in using the school admin using the api
export async function signInAdmin(
  payload: LoginPayload,
): Promise<LoginResponse> {
  try {
    const response = await apiClient.post<LoginResponse>(
      "/auth/sign-in",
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

/** Emails a 6-digit reset code. The API answers the same way whether or not the account exists. */
export async function forgotPassword(email: string) {
  try {
    const response = await apiClient.post<PasswordResetResponse>(
      "/auth/forgot-password",
      { email: email.toLowerCase() },
    );
    return response.data;
  } catch (error) {
    throw toApiError(error, "Could not send the reset code. Please try again.");
  }
}

/** Sets a new password using the emailed code; the API then signs the user out everywhere. */
export async function resetPassword(payload: ResetPasswordPayload) {
  try {
    const response = await apiClient.post<PasswordResetResponse>(
      "/auth/reset-password",
      payload,
    );
    return response.data;
  } catch (error) {
    throw toApiError(error, "Could not reset your password. Please try again.");
  }
}

/** Ends this browser's session on the API and clears the session cookie. */
export async function signOutAdmin() {
  try {
    await apiClient.post("/auth/sign-out");
  } catch (error) {
    throw toApiError(error, "Could not sign out. Please try again.");
  }
}
