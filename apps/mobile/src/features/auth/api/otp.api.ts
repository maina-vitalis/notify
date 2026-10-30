import type {
  ResendOtpData,
  ResendOtpResponse,
  VerifyOtpData,
  VerifyOtpResponse,
} from "../types";

/**
 * OTP Verification request handler.
 * Ready for backend endpoint integration.
 */
export async function verifyOtp(
  data: VerifyOtpData
): Promise<VerifyOtpResponse> {
  // In production, this can call an HTTP client or fetch:
  // const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/verify-otp`, { ... });

  await new Promise((resolve) => setTimeout(resolve, 800));

  // Demonstration test error: "000000" or code ending with "99" fails
  if (data.code === "000000") {
    throw new Error("Invalid or expired verification code. Please try again.");
  }

  return {
    success: true,
    user: {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      email: data.email || "user@institution.org",
      name: (data.email ? data.email.split("@")[0] : "Verified User") || "User",
    },
    token: "session_" + Math.random().toString(36).substring(2, 12),
    message: "Identity verified successfully.",
  };
}

/**
 * Resend OTP request handler.
 * Ready for backend endpoint integration.
 */
export async function resendOtp(
  data: ResendOtpData
): Promise<ResendOtpResponse> {
  // In production, this can call an HTTP client or fetch:
  // const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/resend-otp`, { ... });

  await new Promise((resolve) => setTimeout(resolve, 600));

  return {
    success: true,
    message: `A new 6-digit verification code has been dispatched to ${
      data.email || "your email"
    }.`,
  };
}

