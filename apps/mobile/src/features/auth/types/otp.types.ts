import type { AuthUser } from "./index";
import type { OtpSchema } from "../schemas/otp.schema";

export type VerifyOtpData = OtpSchema;

export interface VerifyOtpResponse {
  success: boolean;
  user?: AuthUser;
  token?: string;
  message?: string;
}

export interface ResendOtpData {
  email?: string;
}

export interface ResendOtpResponse {
  success: boolean;
  message: string;
}

export interface OtpFormErrors {
  code?: string;
  general?: string;
}

