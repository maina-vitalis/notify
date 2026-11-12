import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { InjectDrizzle } from '@nestjs/drizzle';
import crypto from 'node:crypto';
import type { Database } from '../../database/relations.js';
import {
  institution,
  member,
  user as userTable,
} from '../../database/schema/index.js';
import { UsersRepository } from '../users/users.repository.js';
import type { User } from '../users/user.interface.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
    @InjectDrizzle() private readonly db: Database,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ user: User; member: any; institution: any }> {
    const email = dto.email.toLowerCase().trim();
    const code = dto.institutionCode.toUpperCase().trim();

    // 1. Verify institution exists
    const targetInstitution = await this.db.query.institution.findFirst({
      where: { code },
    });

    if (!targetInstitution) {
      throw new NotFoundException(
        `Institution with code "${dto.institutionCode}" not found.`,
      );
    }

    if (targetInstitution.status !== 'active') {
      throw new BadRequestException(
        `Institution "${targetInstitution.name}" is not active.`,
      );
    }

    // 2. Check if user already exists
    if (await this.usersRepository.findByEmail(email)) {
      throw new ConflictException(
        'A user with this email address already exists.',
      );
    }

    // 3. Hash password
    const passwordHash = await this.passwordHasher.hash(dto.password);
    const userId = crypto.randomUUID();

    // 4. Create user and member record with 'trainee' role in a single transaction
    const { createdUser, createdMember } = await this.db.transaction(
      async (tx) => {
        const [newUser] = await tx
          .insert(userTable)
          .values({
            id: userId,
            name: dto.name,
            email,
            passwordHash,
            platformRole: 'user',
          })
          .returning();

        const [newMember] = await tx
          .insert(member)
          .values({
            userId: newUser.id,
            institutionId: targetInstitution.id,
            role: 'trainee', // Default role for new registrations
          })
          .returning();

        return { createdUser: newUser, createdMember: newMember };
      },
    );

    return {
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        emailVerified: createdUser.emailVerified,
        platformRole: createdUser.platformRole,
      },
      member: createdMember,
      institution: targetInstitution,
    };
  }

  async verify(email: string, password: string): Promise<User | null> {
    const found = await this.usersRepository.findCredentials(email);

    // If account not found or no password hash, verify against dummy hash
    // to prevent timing attacks.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash ?? null,
    );

    if (!valid || !found?.passwordHash) {
      return null;
    }

    // Upgrade hash if OWASP cost settings changed
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.usersRepository.updatePasswordHash(
        found.user.id,
        await this.passwordHasher.hash(password),
      );
    }

    return found.user;
  }
}
