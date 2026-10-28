import type { SignInSchema } from "../schemas";

export type SignUpFormData = SignInSchema;

export interface SignUpFormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
  general?: string;
}
