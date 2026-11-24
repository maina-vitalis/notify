import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

export const pushTokenSchema = z.object({
  token: z
    .string()
    .regex(
      /^ExponentPushToken\[.+\]$|^ExpoPushToken\[.+\]$/,
      'Invalid Expo push token format',
    ),
  platform: z.enum(['ios', 'android']),
  deviceId: z.string().min(1),
});

export const deactivateTokenSchema = z.object({
  token: z.string().min(1),
  deviceId: z.string().min(1),
});

export class RegisterPushTokenDto extends createZodDto(pushTokenSchema) {}
export class DeactivatePushTokenDto extends createZodDto(
  deactivateTokenSchema,
) {}
