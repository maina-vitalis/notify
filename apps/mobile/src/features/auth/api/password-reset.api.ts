import { mobileApiClient } from "@/lib/api-client";
import { isAxiosError } from "axios";
import { PasswordResetResponse, ResetPasswordData } from "../types";

function toError(error: unknown, fallback: string) {
  if (isAxiosError(error) && error.response?.data?.message) {
    return new Error(error.response.data.message);
  }
  return new Error(error instanceof Error ? error.message : fallback);
}

// sends a 6-digit reset code (same answer whether or not the account exists)
export async function forgotPassword({ email }: { email: string }) {
  try {
    const res = await mobileApiClient.post<PasswordResetResponse>(
      "/auth/forgot-password",
      { email: email.toLowerCase() },
    );
    return res.data;
  } catch (error) {
    throw toError(error, "Could not send the reset code");
  }
}

// sets the new password using the emailed code

export async function resetPassword(data: ResetPasswordData) {
  try {
    const res = await mobileApiClient.post<PasswordResetResponse>(
      "/auth/reset-password",
      data,
    );

    return res.data;
  } catch (error) {
    throw toError(error, "Could not reset your password");
  }
}
