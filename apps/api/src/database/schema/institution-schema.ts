import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { organization } from './auth-schema.js';

export const planEnum = pgEnum('planEnum', [
  'free',
  'standard',
  'pro',
  'custom',
]);

export const institutionStatusEnum = pgEnum('institution_status', [
  'pending',
  'active',
  'closed',
]);

export const institution = pgTable('institution', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: text('organization_id')
    .unique()
    .references(() => organization.id),
  name: varchar({ length: 255 }).notNull(),
  plan: planEnum('plan').notNull().default('free'),
  status: institutionStatusEnum('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const institutionDomains = pgTable('institution_domain', {
  id: uuid('id').primaryKey().defaultRandom(),
  institutionId: uuid('institution_id')
    .notNull()
    .references(() => institution.id, { onDelete: 'cascade' }),
  domain: varchar('domain', { length: 255 }).notNull().unique(),
});
