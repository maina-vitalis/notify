import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const LookupInstitutionSchema = z.object({
  email: z.email('Please enter a valid email address').toLowerCase().trim(),
});

export class LookupInstitutionDTO extends createZodDto(
  LookupInstitutionSchema,
) {}
