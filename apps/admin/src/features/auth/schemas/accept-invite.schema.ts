import { z } from "zod";

export const acceptInviteSchema = z
  .object({
    token: z.string().min(1, "Invitation token is required."),
    name: z
      .string()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name must be at most 100 characters."),
    password: z
      .string()
      .min(1, "Password is required.")
      .min(8, "Password must be at least 8 characters."),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type AcceptInviteSchemaType = z.infer<typeof acceptInviteSchema>;
