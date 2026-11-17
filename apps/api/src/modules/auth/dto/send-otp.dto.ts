import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SendOtpSchema = z.object({
  email: z.email('please provide a valid email').nonempty().trim(),
});

export class SendOtpDto extends createZodDto(SendOtpSchema) {}
