import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').trim(),
  email: z.email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  departmentId: z.uuid('Please select a valid department').optional(),
});

export class RegisterDto extends createZodDto(RegisterSchema) {}
