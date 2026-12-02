import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const SetMemberDepartmentsSchema = z.object({
  departmentIds: z.array(z.uuid()).max(20),
});

export class SetMemberDepartmentsDTO extends createZodDto(
  SetMemberDepartmentsSchema,
) {}
