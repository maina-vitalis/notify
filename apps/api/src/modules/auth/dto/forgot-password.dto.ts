import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ForgotPasswordSchema = z.object({
  email: z.email('Please enter a valid email address').toLowerCase().trim(),
});

export class ForgotPasswordDto extends createZodDto(ForgotPasswordSchema) {}
