import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const createMemoSchema = z.object({
  title: z.string().min(1, 'Memo title is required.'),

  content: z.string().min(1, 'Memo content is required.'),

  priority: z.enum(['low', 'standard', 'urgent']).optional(),

  targetRoles: z
    .array(z.string())
    .min(1, 'At least one target role must be selected.'),

  // optional narrowing: only members of these departments receive the memo
  targetDepartmentIds: z.array(z.uuid()).max(50).default([]),
});

export class CreateMemoDto extends createZodDto(createMemoSchema) {}
