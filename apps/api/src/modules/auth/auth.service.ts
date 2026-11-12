import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { JwtSigner, PasswordHasher } from '@nestjs/authentication';
import crypto from 'node:crypto';
import type { Database } from '../../database/relations.js';
import { member, user } from '../../database/schema/index.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  private readonly hasher = new PasswordHasher();
  private readonly signer: JwtSigner;

  constructor(
    @InjectDrizzle()
    private readonly db: Database,
    private readonly configService: ConfigService,
  ) {
    const secret =
      this.configService.get<string>('JWT_SECRET') ||
      'super-secret-default-key-at-least-32-chars-long!';
    this.signer = new JwtSigner({
      key: secret,
      ttl: '7d',
    });
  }

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const code = dto.institutionCode.toUpperCase().trim();

    // 1. Verify institution exists by code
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
        `Institution "${targetInstitution.name}" is currently not active.`,
      );
    }

    // 2. Check if user already exists
    const existing = await this.db.query.user.findFirst({
      where: { email },
    });

    if (existing) {
      throw new ConflictException(
        'A user with this email address already exists.',
      );
    }

    // 3. Hash password
    const passwordHash = await this.hasher.hash(dto.password);
    const userId = crypto.randomUUID();

    // 4. Create user and member records in a transaction
    const { createdUser, createdMember } = await this.db.transaction(
      async (tx) => {
        const [newUser] = await tx
          .insert(user)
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
            role: 'trainee', // Default role for new signups
          })
          .returning();

        return { createdUser: newUser, createdMember: newMember };
      },
    );

    // 5. Generate access token
    const accessToken = this.signer.sign({
      sub: createdUser.id,
      email: createdUser.email,
      platformRole: createdUser.platformRole,
      institutionId: targetInstitution.id,
      role: createdMember.role,
    });

    return {
      message: 'Registration successful',
      accessToken,
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        platformRole: createdUser.platformRole,
      },
      institution: {
        id: targetInstitution.id,
        name: targetInstitution.name,
        code: targetInstitution.code,
      },
      member: {
        id: createdMember.id,
        role: createdMember.role,
      },
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();

    // 1. Find user by email
    const foundUser = await this.db.query.user.findFirst({
      where: { email },
    });

    if (!foundUser) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // 2. Verify password
    const isPasswordValid = await this.hasher.verify(
      dto.password,
      foundUser.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // 3. Find user's institution membership
    const membership = await this.db.query.member.findFirst({
      where: { userId: foundUser.id },
      with: {
        institution: true,
      },
    });

    // 4. Issue access token
    const accessToken = this.signer.sign({
      sub: foundUser.id,
      email: foundUser.email,
      platformRole: foundUser.platformRole,
      institutionId: membership?.institutionId,
      role: membership?.role,
    });

    return {
      message: 'Sign in successful',
      accessToken,
      user: {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        platformRole: foundUser.platformRole,
      },
      institution: membership?.institution ?? null,
      member: membership
        ? {
            id: membership.id,
            role: membership.role,
          }
        : null,
    };
  }

  async me(userId: string) {
    const foundUser = await this.db.query.user.findFirst({
      where: { id: userId },
    });

    if (!foundUser) {
      throw new NotFoundException('User not found.');
    }

    const membership = await this.db.query.member.findFirst({
      where: { userId: foundUser.id },
      with: {
        institution: true,
      },
    });

    return {
      user: {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        platformRole: foundUser.platformRole,
      },
      institution: membership?.institution ?? null,
      member: membership
        ? {
            id: membership.id,
            role: membership.role,
          }
        : null,
    };
  }
}
