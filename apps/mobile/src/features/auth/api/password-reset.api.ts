import { mobileApiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type { ForgotPasswordSchema } from "../schemas";
import type { PasswordResetResponse, ResetPasswordData } from "../types";

/** Emails a 6-digit reset code. The API answers the same way whether or not the account exists. */
export async function forgotPassword({ email }: ForgotPasswordSchema) {
  try {
    const res = await mobileApiClient.post<PasswordResetResponse>(
      "/auth/forgot-password",
      { email: email.toLowerCase() },
    );
    return res.data;
  } catch (error) {
    throw toApiError(error, "Could not send the reset code. Please try again.");
  }
}

/** Sets a new password using the emailed code; the API then signs the user out everywhere. */
export async function resetPassword(data: ResetPasswordData) {
  try {
    const res = await mobileApiClient.post<PasswordResetResponse>(
      "/auth/reset-password",
      data,
    );
    return res.data;
  } catch (error) {
    throw toApiError(error, "Could not reset your password. Please try again.");
  }
}
