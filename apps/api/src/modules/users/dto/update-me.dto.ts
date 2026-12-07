import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateMeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(100),
    notifyUrgentOnly: z.boolean(),
  })
  .partial()
  .refine(
    (body) => body.name !== undefined || body.notifyUrgentOnly !== undefined,
    {
      message: 'Nothing to update.',
    },
  );

export class UpdateMeDTO extends createZodDto(UpdateMeSchema) {}
