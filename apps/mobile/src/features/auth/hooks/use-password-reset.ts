import { useMutation } from "@tanstack/react-query";
import { forgotPassword, resetPassword } from "../api";

/** Requests a password reset code for an email. */
export function useForgotPassword() {
  return useMutation({
    mutationFn: forgotPassword,
  });
}

/** Sets a new password with the emailed code. */
export function useResetPassword() {
  return useMutation({
    mutationFn: resetPassword,
  });
}
