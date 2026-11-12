import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').trim(),
  email: z
    .string()
    .email('Please enter a valid email address')
    .toLowerCase()
    .trim(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  institutionCode: z
    .string()
    .min(1, 'Institution code is required')
    .trim()
    .toUpperCase(),
});

export class RegisterDto extends createZodDto(RegisterSchema) {}
