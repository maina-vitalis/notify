import type { SignInSchema } from "../schemas";

export type SignInFormData = SignInSchema;

export interface SignInFormErrors {
  email?: string;
  password?: string;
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
