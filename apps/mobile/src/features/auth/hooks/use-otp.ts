import { useMutation } from "@tanstack/react-query";
import { resendOTP, verifyOtp } from "../api";

/** Verifies the email with the 6-digit code. */
export function useVerifyOtp() {
  return useMutation({
    mutationFn: verifyOtp,
  });
}

/** Sends (or re-sends) the email verification code. */
export function useResendOtp() {
  return useMutation({
    mutationFn: (email: string) => resendOTP(email),
  });
}
