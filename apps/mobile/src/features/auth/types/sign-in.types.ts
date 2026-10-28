import type { SignInSchema } from "../schemas/sign-in.schema";

export type SignInFormData = SignInSchema;

export interface SignInFormErrors {
  email?: string;
  password?: string;
  general?: string;
}
