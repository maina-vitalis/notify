import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const ProvisionSchema = z.object({
  name: z.string().trim().min(2).max(120),

  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      error: 'Slug must contain only lowercase letters, numbers and hyphens',
    }),

  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2)
    .max(20)
    .regex(/^[A-Z0-9_-]+$/),

  adminEmail: z.email().trim().toLowerCase(),
  invitedById: z.string(),
});

export class ProvisionDTO extends createZodDto(ProvisionSchema) {}
