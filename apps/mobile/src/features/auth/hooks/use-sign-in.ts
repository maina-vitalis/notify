import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { signIn } from "../api";
import type { SignInFormData, SignInResponse } from "../types";

export function useSignIn(
  options?: UseMutationOptions<SignInResponse, Error, SignInFormData>,
) {
  return useMutation({
    mutationFn: (credentials: SignInFormData) => signIn(credentials),
    ...options,
  });
}
