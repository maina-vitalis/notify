import { createZodDto } from 'nestjs-zod';
import { createMemoSchema } from './create-memo.dto.js';

export const updateMemoSchema = createMemoSchema
  .pick({
    title: true,
    content: true,
    priority: true,
  })
  .partial()
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'Provide atleast one field to update',
  });

export class UpdateMemoDto extends createZodDto(updateMemoSchema) {}
