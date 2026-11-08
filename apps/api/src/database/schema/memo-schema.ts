import {
  index,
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

export const memoTargetScopeEnum = pgEnum('memo_target_scopr', [
  'all',
  'role',
  'deparment',
  'intersection',
]);

export const memo = pgTable(
  'memos',
  {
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

    // role of the sender when he/she was sending the memo
    senderRoleSnapShot: varchar('sender_role_snapshot', {
      length: 255,
    }).notNull(),

    //target group
    targetScope: memoTargetScopeEnum('target_scope').default('all').notNull(),

    targetRoles: text('target_role').array().notNull().default([]),
    targetDepartmentIds: uuid('target_department_ids')
      .array()
      .notNull()
      .default([]),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('memo_org_idx').on(table.organizationId),
    index('memo_status_idx').on(table.status),
    index('memo_created_at_idx').on(table.createdAt),
  ],
);

export type Memo = typeof memo.$inferSelect;
export type NewMemo = typeof memo.$inferInsert;
