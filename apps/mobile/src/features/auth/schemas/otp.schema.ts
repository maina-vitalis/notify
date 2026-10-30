import { z } from "zod";

export const otpSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, { message: "Verification code is required" })
    .length(6, { message: "Verification code must be exactly 6 digits" })
    .regex(/^\d{6}$/, { message: "Verification code must contain only numbers" }),
  email: z
    .string()
    .trim()
    .email({ message: "Invalid email address" })
    .optional(),
});

export type OtpSchema = z.infer<typeof otpSchema>;

