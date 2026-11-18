import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { verifyOtp } from "../api";
import { VerifyOtpData, VerifyOtpResponse } from "../types";

export function useVerifyOtp(
  options: UseMutationOptions<VerifyOtpResponse, Error, VerifyOtpData>,
) {
  return useMutation({
    mutationFn: verifyOtp,
    ...options,
  });
}
