import { mobileApiClient } from "@/lib/api-client";
import { useMobileAuthStore } from "@/lib/stores/auth-store";
import type {
  ResendOtpData,
  ResendOtpResponse,
  VerifyOtpData,
  VerifyOtpResponse,
} from "../types";
import { apiFetch } from "@/lib/api";

/**
 * Maps raw Better-Auth OTP error codes or messages to clean, user-friendly messages.
 */
export function formatOtpErrorMessage(error: any): string {
  if (!error) return "An unexpected error occurred. Please try again.";

  const message = error.message?.toLowerCase?.() || "";
  const code = error.code?.toUpperCase?.() || "";

  // 1. Invalid OTP
  if (
    code === "INVALID_OTP" ||
    message.includes("invalid otp") ||
    message.includes("invalid code") ||
    message.includes("incorrect")
  ) {
    return "Invalid verification code. Please check the 6 digits and try again.";
  }

  // 2. Expired OTP
  if (code === "OTP_EXPIRED" || message.includes("expired")) {
    return "Verification code has expired. Please tap 'Resend Code' to get a new one.";
  }

  // 3. Too many attempts / Rate limiting
  if (
    code === "TOO_MANY_ATTEMPTS" ||
    code === "TOO_MANY_REQUESTS" ||
    error.status === 429 ||
    message.includes("too many") ||
    message.includes("rate limit")
  ) {
    return "Too many attempts. Please wait a moment before requesting a new code.";
  }

  // 4. Network errors
  if (
    code === "NETWORK_ERROR" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    message.includes("network request failed") ||
    message.includes("failed to fetch") ||
    message.includes("timeout") ||
    message.includes("network")
  ) {
    return "Unable to connect to the authentication server. Please check your internet connection.";
  }

  // 5. Account/User not found
  if (code === "USER_NOT_FOUND" || message.includes("user not found")) {
    return "Account not found for this email address. Please sign up first.";
  }

  return error.message || "Failed to verify code. Please try again.";
}

/**
 * OTP Verification request handler connected to Better-Auth emailOTP plugin.
 */
export async function verifyOtp(
  data: VerifyOtpData,
): Promise<VerifyOtpResponse> {
  if (!data.email) {
    throw new Error("Email address is required for verification.");
  }

  let user: any = null;
  let token = "";

  try {
    const res = await mobileApiClient.post<{
      user: any;
      accessToken: string;
    }>("/auth/verify-otp", {
      email: data.email.trim(),
      otp: data.code.trim(),
    });
    user = res.data.user;
    token = res.data.accessToken;
  } catch (error: any) {
    const formatted = formatOtpErrorMessage(error);
    throw new Error(formatted);
  }

  // 2. Complete member registration by attaching user to their institution
  let registrationData: any = null;
  try {
    const response = await apiFetch("/members/complete-registration", {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: JSON.stringify({
        sessionToken: token,
        email: data.email.trim(),
      }),
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => null);
      const rawMsg =
        errorJson?.message ||
        "Failed to link account to institution. Please contact support.";
      const errorMsg = Array.isArray(rawMsg) ? rawMsg.join(", ") : rawMsg;
      throw new Error(errorMsg);
    }

    registrationData = await response.json().catch(() => null);
  } catch (err: any) {
    throw new Error(
      err?.message ||
        "Identity verified, but failed to complete institution registration. Please try again.",
    );
  }

  return {
    success: true,
    user: user
      ? {
          id: user.id,
          email: user.email,
          name: user.name || user.email?.split("@")[0] || "Verified User",
        }
      : undefined,
    token: token || undefined,
    message:
      registrationData?.message ||
      "Identity verified and registration completed successfully.",
    member: registrationData?.member,
    institution: registrationData?.institution,
  };
}

/**
 * Resend OTP request handler connected to Better-Auth emailOTP plugin.
 */
export async function resendOtp(
  data: ResendOtpData,
): Promise<ResendOtpResponse> {
  if (!data.email) {
    throw new Error("Email address is required to resend verification code.");
  }

  try {
    await mobileApiClient.post("/auth/resend-otp", {
      email: data.email.trim(),
    });
  } catch (error: any) {
    const formatted = formatOtpErrorMessage(error);
    throw new Error(formatted);
  }

  return {
    success: true,
    message: `A new 6-digit verification code has been dispatched to ${data.email.trim()}.`,
  };
}
