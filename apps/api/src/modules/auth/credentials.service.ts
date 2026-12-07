import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { InjectDrizzle } from '@nestjs/drizzle';
import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Database } from '../../database/relations.js';
import {
  department,
  institution,
  invitation,
  member,
  memberDepartments,
  user as userTable,
} from '../../database/schema/index.js';
import { UsersRepository } from '../users/repository/users.repository.js';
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
    const emailDomain = email.split('@')[1];

    if (!emailDomain) {
      throw new BadRequestException('Invalid email address.');
    }

    // 1. Resolve institution via registered domains
    const domainRecord = await this.db.query.institutionDomain.findFirst({
      where: { domain: emailDomain },
      with: { institution: true },
    });

    if (!domainRecord || !domainRecord.institution) {
      throw new BadRequestException(
        `No registered institution matches the email domain "@${emailDomain}". Please use your institutional email address or contact your administrator.`,
      );
    }

    const targetInstitution = domainRecord.institution;

    if (targetInstitution.status !== 'active') {
      throw new BadRequestException(
        `Institution "${targetInstitution.name}" is not yet active. Please contact your administrator.`,
      );
    }

    // 2. Check if user already exists
    if (await this.usersRepository.findByEmail(email)) {
      throw new ConflictException(
        'A user with this email address already exists.',
      );
    }

    // 3. Check for any pending invitation for this email address at this institution
    const invite = await this.db.query.invitation.findFirst({
      where: { email },
    });

    const assignedRole =
      invite &&
      invite.status === 'pending' &&
      invite.institutionId === targetInstitution.id
        ? (invite.role as any)
        : 'trainee';

    // 4. Members must join a department when the institution has any
    const departmentCount = await this.db.$count(
      department,
      eq(department.institutionId, targetInstitution.id),
    );

    if (departmentCount > 0) {
      if (!dto.departmentId) {
        throw new BadRequestException('Please select your department.');
      }

      const selectedDepartment = await this.db.query.department.findFirst({
        where: { id: dto.departmentId, institutionId: targetInstitution.id },
      });

      if (!selectedDepartment) {
        throw new BadRequestException(
          'Selected department was not found in this institution.',
        );
      }
    }

    // 5. Hash password
    const passwordHash = await this.passwordHasher.hash(dto.password);
    const userId = crypto.randomUUID();

    // 6. Create user, member and department records in a single transaction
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
            role: assignedRole,
          })
          .returning();

        if (departmentCount > 0 && dto.departmentId) {
          await tx.insert(memberDepartments).values({
            memberId: newMember.id,
            departmentId: dto.departmentId,
          });
        }

        if (invite && invite.status === 'pending') {
          await tx
            .update(invitation)
            .set({ status: 'accepted' })
            .where(eq(invitation.id, invite.id));
        }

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
        institutionId: targetInstitution.id,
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

  /** Replaces the password after checking the current one; throws 400 if it doesn't match. */
  async changePassword(
    user: User,
    currentPassword: string,
    newPassword: string,
  ) {
    const valid = await this.verify(user.email, currentPassword);

    if (!valid) {
      throw new BadRequestException('Your current password is incorrect.');
    }

    await this.usersRepository.updatePasswordHash(
      user.id,
      await this.passwordHasher.hash(newPassword),
    );
  }
}
