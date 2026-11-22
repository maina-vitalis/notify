import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const planEnum = pgEnum('planEnum', [
  'free',
  'standard',
  'pro',
  'custom',
]);

export const institutionStatusEnum = pgEnum('institution_status', [
  'pending',
  'active',
  'suspended',
  'closed',
]);

export const institution = pgTable('institutions', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  code: varchar('code', { length: 50 }).notNull().unique(),
  logo: text('logo'),
  plan: planEnum('plan').notNull().default('free'),
  status: institutionStatusEnum('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const institutionDomain = pgTable('institution_domains', {
  id: uuid('id').primaryKey().defaultRandom(),
  institutionId: uuid('institution_id')
    .notNull()
    .references(() => institution.id, { onDelete: 'cascade' }),
  domain: varchar('domain', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Institution = typeof institution.$inferSelect;
export type NewInstitution = typeof institution.$inferInsert;
