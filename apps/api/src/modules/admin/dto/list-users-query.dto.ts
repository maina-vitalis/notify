import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListUsersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  institutionId: z.uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export class ListUsersQueryDTO extends createZodDto(ListUsersQuerySchema) {}
