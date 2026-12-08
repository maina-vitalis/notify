import {
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { institution } from './institution-schema.js';
import { user } from './user-schema.js';
import { member } from './member-schema.js';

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

export const memoTargetScopeEnum = pgEnum('memo_target_scope', [
  'all',
  'role',
  'department',
  'intersection',
]);

export const memo = pgTable(
  'memos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    institutionId: uuid('organization_id')
      .notNull()
      .references(() => institution.id, { onDelete: 'cascade' }),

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
    editedAt: timestamp('edited_at'),
  },
  (table) => [
    index('memo_inst_idx').on(table.institutionId),
    index('memo_status_idx').on(table.status),
    index('memo_created_at_idx').on(table.createdAt),
  ],
);

export const memoReads = pgTable(
  'memo_reads',
  {
    memoId: uuid('memo_id')
      .notNull()
      .references(() => memo.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    readAt: timestamp('read_at').defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.memoId, table.memberId] }),
    index('memo_reads_member_idx').on(table.memberId),
  ],
);

// a member's bookmarked memos; private to that member
export const memoSaves = pgTable(
  'memo_saves',
  {
    memoId: uuid('memo_id')
      .notNull()
      .references(() => memo.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    savedAt: timestamp('saved_at').defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.memoId, table.memberId] }),
    // the Saved tab lists one member's saves, newest first
    index('memo_saves_member_saved_idx').on(table.memberId, table.savedAt),
  ],
);

export type MemoSave = typeof memoSaves.$inferSelect;

export type MemoRead = typeof memoReads.$inferSelect;
export type NewMemoRead = typeof memoReads.$inferInsert;

export type Memo = typeof memo.$inferSelect;
export type NewMemo = typeof memo.$inferInsert;
