import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { Database } from '../../../database/relations.js';
import {
  user as userTable,
  User,
  Member,
} from '../../../database/schema/index.js';
import type { User as AuthenticatedUser } from '../user.interface.js';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  async findById(id: string): Promise<AuthenticatedUser | null> {
    const row = await this.db.query.user.findFirst({
      where: { id },
      with: {
        memberships: true,
      },
    });

    if (!row) return null;
    return this.toUser(row);
  }

  async findByEmail(email: string): Promise<AuthenticatedUser | null> {
    const normalized = email.trim().toLowerCase();
    const row = await this.db.query.user.findFirst({
      where: { email: normalized },
      with: {
        memberships: true,
      },
    });
    if (!row) return null;
    return this.toUser(row);
  }

  async findCredentials(
    email: string,
  ): Promise<{ user: AuthenticatedUser; passwordHash: string } | null> {
    const normalized = email.trim().toLowerCase();
    const row = await this.db.query.user.findFirst({
      where: { email: normalized },
      with: {
        memberships: true,
      },
    });
    if (!row) return null;
    return {
      user: this.toUser(row),
      passwordHash: row.passwordHash,
    };
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.db
      .update(userTable)
      .set({ passwordHash })
      .where(eq(userTable.id, id));
  }

  async markEmailVerified(id: string, email: string): Promise<boolean> {
    const normalized = email.trim().toLowerCase();
    const [updated] = await this.db
      .update(userTable)
      .set({ emailVerified: true })
      .where(eq(userTable.id, id))
      .returning();
    return !!updated;
  }

  private toUser(
    row: User & { memberships: Member | null },
  ): AuthenticatedUser {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      emailVerified: row.emailVerified,
      platformRole: row.platformRole,
      institutionId: row.memberships?.institutionId,
      memberId: row.memberships?.id,
      memberRole: row.memberships?.role,
    };
  }
}
