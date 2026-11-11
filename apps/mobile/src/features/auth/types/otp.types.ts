import type { AuthUser } from "./index";
import type { OtpSchema } from "../schemas/otp.schema";

export type VerifyOtpData = OtpSchema;

export interface VerifyOtpResponse {
  success: boolean;
  user?: AuthUser;
  token?: string;
  message?: string;
  member?: {
    id: string;
    institutionId: string;
    userId: string;
    role: string;
    createdAt?: string;
  };
  institution?: {
    id: string;
    name: string;
    slug: string;
    code: string;
    status: string;
  };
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
