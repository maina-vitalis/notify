import { SignUpSchema } from "../schemas/sign-up.schema";
import { SignInSchema } from "../schemas/sign-in.schema";

export type SignInFormData = SignInSchema;
export type SignUpFormData = SignUpSchema;

export type { SignInFormErrors } from "./sign-in.types";

export interface SignUpFormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
  general?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface SignInResponse {
  user: AuthUser;
  token: string;
}

export interface SignUpResponse {
  user: AuthUser;
  token: string;
}

export * from "./otp.types";
