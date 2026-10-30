import type { SignUpSchema } from "../schemas/sign-up.schema";

export type SignUpFormData = SignUpSchema;

export interface SignUpFormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
  general?: string;
}
