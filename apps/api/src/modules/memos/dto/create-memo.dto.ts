import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const createMemoSchema = z.object({
  title: z.string().min(1, 'Memo title is required.'),

  content: z.string().min(1, 'Memo content is required.'),

  priority: z.enum(['low', 'standard', 'urgent']).optional(),

  targetRoles: z
    .array(z.string())
    .min(1, 'At least one target role must be selected.'),
});

export class CreateMemoDto extends createZodDto(createMemoSchema) {}
