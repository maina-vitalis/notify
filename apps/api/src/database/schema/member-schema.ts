import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { institution } from './institution-schema.js';
import { user } from './user-schema.js';

export const invitationStatusEnum = pgEnum('invitation_status', [
  'pending',
  'accepted',
  'revoked',
  'expired',
]);

export const institutionRoleEnum = pgEnum('institution_role', [
  'admin',
  'principal',
  'deputy_principal',
  'dean',
  'hod',
  'trainer',
  'trainee',
]);

export const member = pgTable(
  'members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    institutionId: uuid('institution_id')
      .notNull()
      .references(() => institution.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' })
      .unique(),
    role: institutionRoleEnum('role').default('trainee').notNull(),
    notifyUrgentOnly: boolean('notify_urgent_only').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('member_institution_idx').on(table.institutionId),
    index('member_user_idx').on(table.userId),
    uniqueIndex('member_institution_user_unique').on(
      table.institutionId,
      table.userId,
    ),
  ],
);

export const invitation = pgTable(
  'invitations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    institutionId: uuid('institution_id')
      .notNull()
      .references(() => institution.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    role: text('role').notNull(),
    status: invitationStatusEnum('status').default('pending').notNull(),
    token: text('token').notNull().unique(),
    inviterId: text('inviter_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    expiresAt: timestamp('expires_at').notNull(),
  },
  (table) => [
    index('invitation_inst_idx').on(table.institutionId),
    index('invitation_email_idx').on(table.email),
  ],
);

export type Member = typeof member.$inferSelect;
export type NewMember = typeof member.$inferInsert;
export type Invitation = typeof invitation.$inferSelect;
export type NewInvitation = typeof invitation.$inferInsert;
