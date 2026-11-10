// src/db/relations.ts
import { relations } from 'drizzle-orm';
import { user, member, invitation } from './auth-schema.js';
import { institutions, institutionDomains } from './institution-schema.js';
import { department, memberDepartments } from './department-schema.js';
import { memo } from './memo-schema.js';

export const institutionsRelations = relations(institutions, ({ many }) => ({
  domains: many(institutionDomains),
  members: many(member),
  invitations: many(invitation),
}));

export const institutionDomainsRelations = relations(
  institutionDomains,
  ({ one }) => ({
    institution: one(institutions, {
      fields: [institutionDomains.institutionId],
      references: [institutions.id],
    }),
  }),
);

export const departmentRelations = relations(department, ({ one, many }) => ({
  institution: one(institutions, {
    fields: [department.institutionId],
    references: [institutions.id],
  }),
  memberMappings: many(memberDepartments),
}));

export const memberRelations = relations(member, ({ one, many }) => ({
  user: one(user, {
    fields: [member.userId],
    references: [user.id],
  }),
  institution: one(institutions, {
    fields: [member.institutionId],
    references: [institutions.id],
  }),
  departments: many(memberDepartments),
}));

export const memberDepartmentsRelations = relations(
  memberDepartments,
  ({ one }) => ({
    member: one(member, {
      fields: [memberDepartments.memberId],
      references: [member.id],
    }),
    department: one(department, {
      fields: [memberDepartments.departmentId],
      references: [department.id],
    }),
  }),
);

export const memoRelations = relations(memo, ({ one }) => ({
  organization: one(institutions, {
    fields: [memo.organizationId],
    references: [institutions.id],
  }),
  author: one(user, {
    fields: [memo.authorId],
    references: [user.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  authoredMemos: many(memo),
  memberships: many(member),
}));
