import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../database/relations.js';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { otpTokens, user as userTable } from '../../database/schema/index.js';
import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { randomInt } from 'crypto';
import { sendPasswordResetEmail } from '../../lib/mail.js';

const RESET_CODE_TTL_MS = 10 * 60 * 1000;
const MAX_RESET_ATTEMPTS = 5;

@Injectable()
export class PasswordResetCodeService {
  private readonly logger = new Logger(PasswordResetCodeService.name);

  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
  ) {}

  //send password reset code
  async requestResetEmail(email: string) {
    try {
      const found = await this.db.query.user.findFirst({
        where: {
          email,
        },
      });

      if (!found) return;

      //one live reset code per email
      await this.db
        .update(otpTokens)
        .set({
          usedAt: new Date(),
        })
        .where(
          and(
            eq(otpTokens.purpose, 'password_reset'),
            eq(otpTokens.email, email),
            isNull(otpTokens.usedAt),
          ),
        );

      const code = randomInt(100000, 1000000).toString();

      //insert the code to the database
      await this.db.insert(otpTokens).values({
        code,
        email,
        userId: found.id,
        purpose: 'password_reset',
        expiresAt: new Date(Date.now() + RESET_CODE_TTL_MS),
      });

      try {
        await sendPasswordResetEmail(email, code);
      } catch (error) {
        this.logger.error(`Failed to send reset code to ${email}`, error);
      }
    } catch (error) {
      this.logger.error(`Password reset request failed for ${email}`, error);
    }
  }

  //password reset
  async resetPassword(code: string, email: string, newPassword: string) {
    const now = new Date();

    const [live] = await this.db
      .update(otpTokens)
      .set({ attempts: sql`${otpTokens.attempts} + 1` })
      .where(
        and(
          eq(otpTokens.email, email),
          eq(otpTokens.purpose, 'password_reset'),
          isNull(otpTokens.usedAt),
          gt(otpTokens.expiresAt, now),
        ),
      )
      .returning();

    if (!live || live.attempts > MAX_RESET_ATTEMPTS || live.code !== code) {
      throw new BadRequestException('Invalid or expired reset code');
    }

    //hash the password before the transaction since its slow
    const passwordHash = await this.passwordHasher.hash(newPassword);

    await this.db.transaction(async (tx) => {
      const burned = await tx
        .update(otpTokens)
        .set({ usedAt: now })
        .where(and(eq(otpTokens.id, live.id), isNull(otpTokens.usedAt)))
        .returning({ id: otpTokens.id });

      if (burned.length === 0) {
        throw new BadRequestException('Invalid or expired reset code');
      }

      await tx
        .update(userTable)
        .set({ passwordHash, emailVerified: true })
        .where(eq(userTable.id, live.userId));
    });

    //log out everyone holding the old password
    await this.signInService.signOutEverywhere(live.userId);

    return { success: true, message: 'Password reset successfully' };
  }
}
