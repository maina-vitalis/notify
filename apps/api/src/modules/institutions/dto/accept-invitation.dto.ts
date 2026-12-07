import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const AcceptInvitationSchema = z.object({
  token: z.string().nonempty(),
  name: z.string().trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export class AcceptInvitationDTO extends createZodDto(AcceptInvitationSchema) {}
