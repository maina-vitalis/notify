import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { institutionRoleEnum } from '../../../database/schema/index.js';

const UpdateMemberRoleSchema = z.object({
  role: z.enum(institutionRoleEnum.enumValues),
});

export class UpdateMemberRoleDTO extends createZodDto(UpdateMemberRoleSchema) {}
