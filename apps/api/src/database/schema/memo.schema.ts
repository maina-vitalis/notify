import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { organization, user } from './auth-schema.js';

export const memoPriorityEnum = pgEnum('memoPriority', [
  'low',
  'standard',
  'urgent',
]);

export const memoStatusEnum = pgEnum('memoStatus', [
  'draft',
  'published',
  'archived',
]);

export const memo = pgTable('memos', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: text('organization_id')
    .notNull()
    .references(() => organization.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(),
  priority: memoPriorityEnum('priority').default('standard').notNull(),
  status: memoStatusEnum('status').default('draft').notNull(),

  authorId: text('author_id')
    .notNull()
    .references(() => user.id),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Memo = typeof memo.$inferSelect;
export type NewMemo = typeof memo.$inferInsert;
