import {
  index,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { member } from './member-schema.js';
import { institution } from './institution-schema.js';

export const department = pgTable(
  'department',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    institutionId: uuid('institution_id')
      .notNull()
      .references(() => institution.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 150 }).notNull(),
    code: varchar('code', { length: 20 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('dept_org_idx').on(table.institutionId),
    uniqueIndex('dept_org_code_uniq').on(table.institutionId, table.code),
  ],
);

export const memberDepartments = pgTable(
  'member_departments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    departmentId: uuid('department_id')
      .notNull()
      .references(() => department.id, { onDelete: 'cascade' }),
  },
  (table) => [
    index('mem_dept_member_idx').on(table.memberId),
    index('mem_dept_dept_idx').on(table.departmentId),
    uniqueIndex('mem_dept_uniq').on(table.departmentId, table.memberId),
  ],
);

export type Department = typeof department.$inferSelect;
export type NewDepartment = typeof department.$inferInsert;
export type MemberDepartment = typeof memberDepartments.$inferSelect;
export type NewMemberDepartment = typeof memberDepartments.$inferInsert;
