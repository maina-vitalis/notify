import type { OtpSchema } from "../schemas/otp.schema";

export type VerifyOtpData = OtpSchema;

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
}

export interface resendOtpData {
  email: string;
}

export interface resendOtpResponse {
  success: boolean;
  message: string;
}

export interface OtpFormErrors {
  code?: string;
  general?: string;
}
