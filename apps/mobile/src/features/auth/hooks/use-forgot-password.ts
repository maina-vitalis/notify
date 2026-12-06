import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import type { ForgotPasswordSchema } from "../schemas";
import type { PasswordResetResponse } from "../types";
import { forgotPassword } from "../api/password-reset.api";

export function useForgotPassword(
  options?: UseMutationOptions<
    PasswordResetResponse,
    Error,
    ForgotPasswordSchema
  >,
) {
  return useMutation({
    mutationFn: forgotPassword,
    ...options,
  });
}
