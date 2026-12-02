import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { signUp } from "../api";
import type { SignUpPayload, SignUpResponse } from "../types";

export function useSignUp(
  options?: UseMutationOptions<SignUpResponse, Error, SignUpPayload>,
) {
  return useMutation({
    mutationFn: (credentials: SignUpPayload) => signUp(credentials),
    ...options,
  });
}
