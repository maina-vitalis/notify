import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import type { PasswordResetResponse, ResetPasswordData } from "../types";
import { resetPassword } from "../api/password-reset.api";

export function useResetPassword(
  options?: UseMutationOptions<PasswordResetResponse, Error, ResetPasswordData>,
) {
  return useMutation({
    mutationFn: resetPassword,
    ...options,
  });
}
