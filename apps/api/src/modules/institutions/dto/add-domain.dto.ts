import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const AddDomainSchema = z.object({
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/,
      'Enter a valid domain, e.g. school.ac.ke',
    ),
});

export class AddDomainDTO extends createZodDto(AddDomainSchema) {}
