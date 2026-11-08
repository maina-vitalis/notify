// src/db/relations.ts
import { relations } from 'drizzle-orm';
import { user, organization, member } from './auth-schema.js';
import { institution, institutionDomains } from './institution-schema.js';
import { department, memberDepartments } from './department-schema.js';
import { memo } from './memo-schema.js';

export const organizationRelations = relations(
  organization,
  ({ one, many }) => ({
    institution: one(institution, {
      fields: [organization.id],
      references: [institution.organizationId],
    }),
    members: many(member),
    departments: many(department),
    memos: many(memo),
  }),
);

export const institutionRelations = relations(institution, ({ one, many }) => ({
  organization: one(organization, {
    fields: [institution.organizationId],
    references: [organization.id],
  }),
  domains: many(institutionDomains),
}));

export const institutionDomainsRelations = relations(
  institutionDomains,
  ({ one }) => ({
    institution: one(institution, {
      fields: [institutionDomains.institutionId],
      references: [institution.id],
    }),
  }),
);

export const departmentRelations = relations(department, ({ one, many }) => ({
  organization: one(organization, {
    fields: [department.organizationId],
    references: [organization.id],
  }),
  memberMappings: many(memberDepartments),
}));

export const memberRelations = relations(member, ({ one, many }) => ({
  user: one(user, {
    fields: [member.userId],
    references: [user.id],
  }),
  organization: one(organization, {
    fields: [member.organizationId],
    references: [organization.id],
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
  organization: one(organization, {
    fields: [memo.organizationId],
    references: [organization.id],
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
