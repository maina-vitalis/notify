import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { Database } from '../../../database/relations.js';
import { user as userTable } from '../../../database/schema/index.js';
import type { User } from '../user.interface.js';

interface UserRow extends User {
  passwordHash: string;
}

@Injectable()
export class UsersRepository {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  async findById(id: string): Promise<User | null> {
    const row = await this.db.query.user.findFirst({
      where: { id },
    });
    if (!row) return null;
    return this.toUser(row);
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalized = email.trim().toLowerCase();
    const row = await this.db.query.user.findFirst({
      where: { email: normalized },
    });
    if (!row) return null;
    return this.toUser(row);
  }

  async findCredentials(
    email: string,
  ): Promise<{ user: User; passwordHash: string } | null> {
    const normalized = email.trim().toLowerCase();
    const row = await this.db.query.user.findFirst({
      where: { email: normalized },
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

  private toUser(row: typeof userTable.$inferSelect): User {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      emailVerified: row.emailVerified,
      platformRole: row.platformRole,
    };
  }
}
