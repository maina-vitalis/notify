import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../database/relations.js';
import { SessionService, TokenService } from '@nestjs/authentication';
import {
  institution,
  invitation,
  member,
  user,
} from '../../database/schema/index.js';
import { and, count, desc, eq, gt, ilike, ne, or, SQL, sql } from 'drizzle-orm';
import { UpdateInstitutionStatusDTO } from './dto/update-institution-status.dto.js';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ListUsersQueryDTO } from './dto/list-users-query.dto.js';

@Injectable()
export class SuperAdminService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly sessionService: SessionService,
    private readonly tokenService: TokenService,
  ) {}

  // headline numbers for the console overview
  async getStats() {
    const byStatus = await this.db
      .select({ status: institution.status, total: count() })
      .from(institution)
      .groupBy(institution.status); // returns an array of objects

    const [{ users }] = await this.db
      .select({ users: count() })
      .from(user)
      .where(ne(user.platformRole, 'super_admin'));

    const [{ pendingInvites }] = await this.db
      .select({ pendingInvites: count() })
      .from(invitation)
      .where(
        and(
          eq(invitation.status, 'pending'),
          gt(invitation.expiresAt, new Date()),
        ),
      );

    //converts it to an Object
    const institutions = Object.fromEntries(
      byStatus.map((row) => [row.status, row.total]),
    );

    return {
      institutions: {
        total: byStatus.reduce((sum, row) => sum + row.total, 0),
        active: institutions.active ?? 0,
        pending: institutions.pending ?? 0,
        suspended: institutions.suspended ?? 0,
        closed: institutions.closed ?? 0,
      },
      users,
      pendingInvites,
    };
  }

  //Every institution with its member count and the admin's email (or the invited email while pending).
  listInstitutions() {
    return this.db
      .select({
        id: institution.id,
        name: institution.name,
        code: institution.code,
        slug: institution.slug,
        status: institution.status,
        plan: institution.plan,
        createdAt: institution.createdAt,
        memberCount: sql<number>`(
        select count(*)::int from ${member}
        where ${member.institutionId} = ${institution.id}
      )`,
        adminEmail: sql<string | null>`coalesce(
        (select ${user.email} from ${member}
        join ${user} on ${user.id} = ${member.userId}
        where ${member.institutionId} = ${institution.id}
            and ${member.role} ='admin'
        order by ${member.createdAt} limit 1 ),

        (select ${invitation.email} from ${invitation}
            where ${invitation.institutionId} = ${institution.id}
            order by ${invitation.createdAt} desc limit 1)
      )`,
      })
      .from(institution)
      .orderBy(desc(institution.createdAt));
  }

  async updateInstitutionStatus(
    id: string,
    { status }: UpdateInstitutionStatusDTO,
  ) {
    const current = await this.db.query.institution.findFirst({
      where: { id },
      columns: { id: true, status: true },
    });

    if (!current) throw new NotFoundException('Institution not found');

    if (current.status === status) {
      throw new BadRequestException(`Institution is already ${status}`);
    }

    if (current.status === 'pending' && status === 'active') {
      throw new BadRequestException(
        'A pending institution becomes active when its administrator accepts the invitation',
      );
    }

    const [updated] = await this.db
      .update(institution)
      .set({ status })
      .where(eq(institution.id, id))
      .returning({
        id: institution.id,
        status: institution.status,
      });

    if (status === 'suspended' || status === 'closed') {
      await this.signOutMembers(id);
    }

    return updated;
  }

  private async signOutMembers(id: string) {
    const members = await this.db
      .select({ userId: member.userId })
      .from(member)
      .where(eq(member.institutionId, id));

    await Promise.all(
      members.map(async ({ userId }) => {
        await this.sessionService.revokeAll(userId);
        await this.tokenService.revokeAll(userId);
      }),
    );
  }

  /** All non-super-admin users, searchable by name/email and filterable by institution. */
  async listUsers({
    page,
    pageSize,
    institutionId,
    search,
  }: ListUsersQueryDTO) {
    const filters: SQL[] = [ne(user.platformRole, 'super_admin')];

    if (search) {
      const pattern = `%${search}%`;
      filters.push(or(ilike(user.name, pattern), ilike(user.email, pattern))!);
    }

    if (institutionId) {
      filters.push(eq(member.institutionId, institutionId));
    }

    const where = and(...filters);

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(user)
      .leftJoin(member, eq(member.userId, user.id))
      .where(where);

    const rows = await this.db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        role: member.role,
        institutionId: institution.id,
        institutionName: institution.name,
        institutionStatus: institution.status,
      })
      .from(user)
      .leftJoin(member, eq(member.userId, user.id))
      .leftJoin(institution, eq(institution.id, member.institutionId))
      .where(where)
      .orderBy(desc(user.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    return { data: rows, total, page, pageSize };
  }

  /** Every invitation; a pending one past its expiry is reported as expired. */
  async listInvitations() {
    const rows = await this.db
      .select({
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        status: invitation.status,
        createdAt: invitation.createdAt,
        expiresAt: invitation.expiresAt,
        institutionId: institution.id,
        institutionName: institution.name,
      })
      .from(invitation)
      .innerJoin(institution, eq(institution.id, invitation.institutionId))
      .orderBy(desc(invitation.createdAt));

    const now = new Date();

    return rows.map((row) => ({
      ...row,
      status:
        row.status === 'pending' && now > row.expiresAt
          ? 'expired'
          : row.status,
    }));
  }
}
