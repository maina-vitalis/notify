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
  departmentId?: string;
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
}

/** Validated details form plus the department picked in the second step */
export type SignUpPayload = SignUpFormData & { departmentId?: string };

export interface DepartmentOption {
  id: string;
  name: string;
  code: string;
}

/** `GET /institutions/lookup`: institution matched by the email domain */
export interface InstitutionLookupResponse {
  institution: { id: string; name: string };
  departments: DepartmentOption[];
}

export * from "./otp.types";
export * from "./password-reset.types";
