import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { signUp } from "../api";
import type { SignUpFormData, SignUpResponse } from "../types";

export function useSignUp(
  options?: UseMutationOptions<SignUpResponse, Error, SignUpFormData>,
) {
  return useMutation({
    mutationFn: (credentials: SignUpFormData) => signUp(credentials),
    ...options,
  });
}
