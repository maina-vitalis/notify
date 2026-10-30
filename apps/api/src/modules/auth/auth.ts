// auth.ts
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '../../database/db.js';
import * as schema from './../../database/schema/index.js';
import { expo } from '@better-auth/expo';

export const auth = betterAuth({
  emailAndPassword: { enabled: true },
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  plugins: [expo()],
});
