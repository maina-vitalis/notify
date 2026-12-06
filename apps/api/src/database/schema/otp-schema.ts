import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { user } from './user-schema.js';

const at = (name: string) =>
  timestamp(name, { withTimezone: true, mode: 'date' });

export const otpPurposeEnum = pgEnum('otp_purpose', [
  'email_verification',
  'password_reset',
]);

export const otpTokens = pgTable(
  'otp_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    code: text('code').notNull(),
    purpose: otpPurposeEnum('purpose').notNull().default('email_verification'),
    attempts: integer('attempts').notNull().default(0),
    usedAt: at('used_at'),
    expiresAt: at('expire_at').notNull(),
    createdAt: at('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('otp_tokens_email_idx').on(table.email),
    index('otp_tokens_code_idx').on(table.code),
    index('otp_tokens_user_id_idx').on(table.userId), // indexes the user_id
  ],
);

export type OtpToken = typeof otpTokens.$inferSelect;
export type NewOtpToken = typeof otpTokens.$inferInsert;
