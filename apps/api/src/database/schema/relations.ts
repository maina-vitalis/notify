// src/db/relations.ts
import { relations } from 'drizzle-orm';
import { user, member, invitation } from './auth-schema.js';
import { institution, institutionDomain } from './institution-schema.js';
import { department, memberDepartments } from './department-schema.js';
import { memo } from './memo-schema.js';

export const institutionsRelations = relations(institution, ({ many }) => ({
  domains: many(institutionDomain),
  members: many(member),
  invitations: many(invitation),
}));

export const institutionDomainsRelations = relations(
  institutionDomain,
  ({ one }) => ({
    institution: one(institution, {
      fields: [institutionDomain.institutionId],
      references: [institution.id],
    }),
  }),
);

export const departmentRelations = relations(department, ({ one, many }) => ({
  institution: one(institution, {
    fields: [department.institutionId],
    references: [institution.id],
  }),
  memberMappings: many(memberDepartments),
}));

export const memberRelations = relations(member, ({ one, many }) => ({
  user: one(user, {
    fields: [member.userId],
    references: [user.id],
  }),
  institution: one(institution, {
    fields: [member.institutionId],
    references: [institution.id],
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
  institution: one(institution, {
    fields: [memo.institutionId],
    references: [institution.id],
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

export const invitationRelations = relations(invitation, ({ one }) => ({
  institution: one(institution, {
    fields: [invitation.institutionId],
    references: [institution.id],
  }),
}));
