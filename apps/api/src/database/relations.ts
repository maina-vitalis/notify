import { defineRelations } from 'drizzle-orm';
import * as schema from './schema/index.js';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

export const relations = defineRelations(schema, (r) => ({
  user: {
    memberships: r.many.member(),
    sessions: r.many.sessions(),
    refreshTokens: r.many.refreshTokens(),
    otpTokens: r.many.otpTokens(),
    memo: r.many.memo(),
  },

  sessions: {
    user: r.one.user({
      from: r.sessions.userId,
      to: r.user.id,
    }),
  },
  refreshTokens: {
    user: r.one.user({
      from: r.refreshTokens.userId,
      to: r.user.id,
    }),
  },
  institution: {
    members: r.many.member(),
    domains: r.many.institutionDomain(),
    invitations: r.many.invitation(),
    departments: r.many.department(),
    memos: r.many.memo(),
  },

  institutionDomain: {
    institution: r.one.institution({
      from: r.institutionDomain.institutionId,
      to: r.institution.id,
    }),
  },

  member: {
    user: r.one.user({
      from: r.member.userId,
      to: r.user.id,
    }),
    institution: r.one.institution({
      from: r.member.institutionId,
      to: r.institution.id,
    }),
  },
  invitation: {
    institution: r.one.institution({
      from: r.invitation.institutionId,
      to: r.institution.id,
    }),
    inviter: r.one.user({
      from: r.invitation.inviterId,
      to: r.user.id,
    }),
  },
  department: {
    institution: r.one.institution({
      from: r.department.institutionId,
      to: r.institution.id,
    }),
  },

  otpTokens: {
    user: r.one.user({
      from: r.otpTokens.userId,
      to: r.user.id,
    }),
  },

  memo: {
    institution: r.one.institution({
      from: r.memo.institutionId,
      to: r.institution.id,
    }),

    user: r.one.user({
      from: r.memo.authorId,
      to: r.user.id,
    }),
  },
}));

export type Database = NodePgDatabase<typeof relations>;
