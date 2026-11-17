import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const VerifyOtpSchema = z.object({
  email: z.email('please provide a valid email').nonempty(),
  code: z.string().min(6, 'Atleast 6 characters are required'),
});

export class VerifyOtpDto extends createZodDto(VerifyOtpSchema) {}
