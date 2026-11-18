import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { resendOTP } from "../api";
import { resendOtpResponse } from "../types";

export function useResendOtp(
  options?: UseMutationOptions<resendOtpResponse, Error, string>,
) {
  return useMutation({
    mutationFn: (email: string) => resendOTP(email),
    ...options,
  });
}
