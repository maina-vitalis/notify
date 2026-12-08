import { defineRelations } from 'drizzle-orm';
import * as schema from './schema/index.js';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

export const relations = defineRelations(schema, (r) => ({
  user: {
    memberships: r.one.member({
      from: r.user.id,
      to: r.member.userId,
    }),
    sessions: r.many.sessions(),
    refreshTokens: r.many.refreshTokens(),
    emailTokens: r.many.emailTokens(),
    otpTokens: r.many.otpTokens(),
    memos: r.many.memo(),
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

  emailTokens: {
    user: r.one.user({
      from: r.emailTokens.userId,
      to: r.user.id,
    }),
  },

  institution: {
    members: r.many.member(),
    domains: r.many.institutionDomain(),
    invitations: r.many.invitation(),
    departments: r.many.department(),
    memos: r.many.memo(),
    pushTokens: r.many.pushTokens(),
    deliveries: r.many.notificationDeliveries(),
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

    departments: r.many.department({
      from: r.member.id.through(r.memberDepartments.memberId),
      to: r.department.id.through(r.memberDepartments.departmentId),
    }),

    pushTokens: r.many.pushTokens(),
    deliveries: r.many.notificationDeliveries(),
    reads: r.many.memoReads(),
    saves: r.many.memoSaves(),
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
    members: r.many.member(),
  },

  memberDepartments: {
    member: r.one.member({
      from: r.memberDepartments.memberId,
      to: r.member.id,
    }),

    department: r.one.department({
      from: r.memberDepartments.departmentId,
      to: r.department.id,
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

    author: r.one.user({
      from: r.memo.authorId,
      to: r.user.id,
    }),

    deliveries: r.many.notificationDeliveries(),
    reads: r.many.memoReads(),
    saves: r.many.memoSaves(),
  },

  pushTokens: {
    institution: r.one.institution({
      from: r.pushTokens.institutionId,
      to: r.institution.id,
    }),
    member: r.one.member({
      from: r.pushTokens.memberId,
      to: r.member.id,
    }),
  },

  notificationDeliveries: {
    institution: r.one.institution({
      from: r.notificationDeliveries.institutionId,
      to: r.institution.id,
    }),
    memo: r.one.memo({
      from: r.notificationDeliveries.memoId,
      to: r.memo.id,
    }),
    member: r.one.member({
      from: r.notificationDeliveries.memberId,
      to: r.member.id,
    }),
    pushToken: r.one.pushTokens({
      from: r.notificationDeliveries.pushTokenId,
      to: r.pushTokens.id,
    }),
  },

  memoReads: {
    memo: r.one.memo({
      from: r.memoReads.memoId,
      to: r.memo.id,
      optional: false,
    }),

    member: r.one.member({
      from: r.memoReads.memberId,
      to: r.member.id,
      optional: false,
    }),
  },

  memoSaves: {
    memo: r.one.memo({
      from: r.memoSaves.memoId,
      to: r.memo.id,
      optional: false,
    }),

    member: r.one.member({
      from: r.memoSaves.memberId,
      to: r.member.id,
      optional: false,
    }),
  },
}));

export type Database = NodePgDatabase<typeof relations>;
