import { useMutation } from "@tanstack/react-query";
import {
  lookupInstitution,
  signIn,
  signOut,
  signOutEverywhere,
  signUp,
} from "../api";
import type { SignInFormData, SignUpPayload } from "../types";

/** Signs in with email and password; the API layer stores the session. */
export function useSignIn() {
  return useMutation({
    mutationFn: (credentials: SignInFormData) => signIn(credentials),
  });
}

/** Creates an account; the user verifies their email next. */
export function useSignUp() {
  return useMutation({
    mutationFn: (payload: SignUpPayload) => signUp(payload),
  });
}

/** Finds the institution (and its departments) for an email's domain. */
export function useInstitutionLookup() {
  return useMutation({
    mutationFn: (email: string) => lookupInstitution(email),
  });
}

/** Signs out this device. */
export function useSignOut() {
  return useMutation({ mutationFn: signOut });
}

/** Signs out every device, this one included. */
export function useSignOutEverywhere() {
  return useMutation({ mutationFn: signOutEverywhere });
}
