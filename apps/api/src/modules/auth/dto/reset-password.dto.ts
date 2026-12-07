import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ResetPasswordSchema = z.object({
  email: z.email('Please enter a valid email address').toLowerCase().trim(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'The code must be 6 digits'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters.'),
});

export class ResetPasswordDto extends createZodDto(ResetPasswordSchema) {}
