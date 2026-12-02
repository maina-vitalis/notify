import { z } from 'zod';

export const envSchema = z.object({
  DATABASE_URL: z.string(),
  RESEND_API_KEY: z.string(),
  CORS_ORIGINS: z.string().optional(),
  REDIS_URL: z.string(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
});

export type envTypes = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    throw new Error(`Config validation error: ${result.error.toString()}`);
  }

  return result.data;
}
