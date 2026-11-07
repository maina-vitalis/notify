import { relations } from 'drizzle-orm';
import {
  account,
  invitation,
  member,
  organization,
  session,
  user,
} from './auth-schema.js';
import { institution } from './institution-schema.js';
import { memo } from './memo.schema.js';

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  members: many(member),
  invitations: many(invitation),
  memos: many(memo),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const organizationRelations = relations(
  organization,
  ({ many, one }) => ({
    members: many(member),
    invitations: many(invitation),
    institutions: one(institution),
    memos: many(memo),
  }),
);

export const memberRelations = relations(member, ({ one }) => ({
  organization: one(organization, {
    fields: [member.organizationId],
    references: [organization.id],
  }),
  user: one(user, {
    fields: [member.userId],
    references: [user.id],
  }),
}));

export const invitationRelations = relations(invitation, ({ one }) => ({
  organization: one(organization, {
    fields: [invitation.organizationId],
    references: [organization.id],
  }),
  user: one(user, {
    fields: [invitation.inviterId],
    references: [user.id],
  }),
}));

export const institutionRelations = relations(institution, ({ one }) => ({
  organization: one(organization, {
    fields: [institution.organizationId],
    references: [organization.id],
  }),
}));

export const memoRelations = relations(memo, ({ one }) => ({
  user: one(user, {
    fields: [memo.authorId],
    references: [user.id],
  }),

  organization: one(organization, {
    fields: [memo.organizationId],
    references: [organization.id],
  }),
}));
