import { createZodDto } from 'nestjs-zod';
import { CreateDepartmentSchema } from './create-department.dto.js';

export class UpdateDepartmentDto extends createZodDto(
  CreateDepartmentSchema.partial(),
) {}
