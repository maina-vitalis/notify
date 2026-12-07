import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateInstitutionStatusSchema = z.object({
  status: z.enum(['active', 'suspended', 'closed']),
});

export class UpdateInstitutionStatusDTO extends createZodDto(
  UpdateInstitutionStatusSchema,
) {}
