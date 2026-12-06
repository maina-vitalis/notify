import { mobileApiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type { OtpSchema } from "../schemas";
import type { resendOtpResponse, VerifyOtpResponse } from "../types";

/** Sends (or re-sends) the email verification code. */
export async function resendOTP(email: string) {
  try {
    const res = await mobileApiClient.post<resendOtpResponse>(
      "/auth/send-otp",
      { email },
    );
    return res.data;
  } catch (error) {
    throw toApiError(error, "Failed to send the verification code.");
  }
}

/** Verifies the email with the 6-digit code. */
export async function verifyOtp({ code, email }: OtpSchema) {
  try {
    const res = await mobileApiClient.post<VerifyOtpResponse>(
      "/auth/verify-otp",
      { email, code },
    );
    return res.data;
  } catch (error) {
    throw toApiError(error, "Something went wrong. Please try again.");
  }
}
