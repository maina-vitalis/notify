import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { verifyOtp } from "../api";
import type { VerifyOtpData, VerifyOtpResponse } from "../types";

export function useVerifyOtp(
  options?: UseMutationOptions<VerifyOtpResponse, Error, VerifyOtpData>,
) {
  return useMutation({
    mutationFn: (data: VerifyOtpData) => verifyOtp(data),
    ...options,
  });
}
