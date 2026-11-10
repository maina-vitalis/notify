// auth.ts
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '../../database/db.js';
import * as schema from './../../database/schema/index.js';
import { expo } from '@better-auth/expo';
import { emailOTP, admin, organization } from 'better-auth/plugins';
import { sendOtpEmail } from '../../lib/mail.js';
import { getCorsOrigins } from '../../config/cors.js';

export const auth = betterAuth({
  emailAndPassword: { enabled: true, requireEmailVerification: true },
  emailVerification: {
    autoSignInAfterVerification: true,
  },

  database: drizzleAdapter(db, { provider: 'pg', schema }),
  plugins: [
    expo(),
    emailOTP({
      overrideDefaultEmailVerification: true,
      sendVerificationOnSignUp: true,
      otpLength: 6,
      expiresIn: 300,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === 'email-verification') {
          void sendOtpEmail(email, otp); // don't await, see below
        }
      },
    }),
    admin({
      defaultRole: 'user',
      adminRoles: 'admin',
    }),
  ],

  trustedOrigins: [
    ...getCorsOrigins(),
    ...(process.env.NODE_ENV === 'development'
      ? ['exp://', 'exp://**', 'exp://192.168.*.*:*/**']
      : []),
  ],
});
