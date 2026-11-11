import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const CompleteRegistrationSchema = z.object({
  sessionToken: z.string().trim().optional(),
  email: z.string().trim().toLowerCase().optional(),
  institutionCode: z.string().trim().toUpperCase().optional(),
  departmentId: z.string().uuid().optional(),
});

export class CompleteRegistrationDTO extends createZodDto(
  CompleteRegistrationSchema,
) {}
