import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const draftFields = z.object({
  title: z.string().trim().min(1, 'A draft needs at least a title.'),
  content: z.string(),
  priority: z.enum(['low', 'standard', 'urgent']),
  targetRoles: z.array(z.string()),
  targetDepartmentIds: z.array(z.uuid()).max(50),
});

// Creating: title is required, everything else is optional
export const createDraftSchema = draftFields.partial({
  content: true,
  priority: true,
  targetRoles: true,
  targetDepartmentIds: true,
});

// Updating: every field is optional, but at least one must be sent
export const updateDraftSchema = draftFields
  .partial()
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'Provide at least one field to update',
  });

export class CreateDraftDto extends createZodDto(createDraftSchema) {}
export class UpdateDraftDto extends createZodDto(updateDraftSchema) {}
