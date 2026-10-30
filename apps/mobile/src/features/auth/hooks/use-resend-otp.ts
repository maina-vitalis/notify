import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { resendOtp } from "../api";
import type { ResendOtpData, ResendOtpResponse } from "../types";

export function useResendOtp(
  options?: UseMutationOptions<ResendOtpResponse, Error, ResendOtpData>
) {
  return useMutation({
    mutationFn: (data: ResendOtpData) => resendOtp(data),
    ...options,
  });
}

