import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateDepartmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Department name must be at least 2 characters')
    .max(150, 'Department name must be at most 150 characters'),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, 'Department code must be at least 2 characters')
    .max(20, 'Department code must be at most 20 characters')
    .regex(/^[A-Z0-9_-]+$/, 'Use letters, numbers, dashes or underscores'),
});

export class CreateDepartmentDto extends createZodDto(CreateDepartmentSchema) {}
