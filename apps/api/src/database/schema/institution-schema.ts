import { pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core';
import { organization } from './auth-schema.js';

export const institutions = pgTable('institution', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: text('organization_id')
    .unique()
    .references(() => organization.id),
});

export const institutionDomains = pgTable('institution_domain', {
  id: uuid('id').primaryKey().defaultRandom(),
  institutionId: uuid('institution_id')
    .notNull()
    .references(() => institutions.id, { onDelete: 'cascade' }),
  domain: varchar('domain', { length: 255 }).notNull().unique(),
});
