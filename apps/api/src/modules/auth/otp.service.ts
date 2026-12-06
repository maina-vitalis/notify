import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../database/relations.js';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { otpTokens, user } from '../../database/schema/index.js';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { randomInt } from 'crypto';
import { sendOtpEmail } from '../../lib/mail.js';
import { Resend } from 'resend';

@Injectable()
export class OtpService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  //send OTP
  async sendOtp(email: string) {
    //get the current user who sent the code
    const user = await this.db.query.user.findFirst({
      where: {
        email,
      },
    });

    if (user?.emailVerified) {
      throw new BadRequestException('The users email is already verified');
    }

    if (!user) {
      throw new NotFoundException('Please create an account');
    }

    //invalidate any unused tokens for this email
    await this.db
      .update(otpTokens)
      .set({
        usedAt: new Date(),
      })
      .where(
        and(
          eq(otpTokens.email, email),
          eq(otpTokens.purpose, 'email_verification'),
          isNull(otpTokens.usedAt),
        ),
      );

    //   generate a random 6 digit code
    const code = randomInt(100000, 1000000).toString();

    //set the expiration to 5 mins
    const expiration = new Date(Date.now() + 5 * 60 * 1000);

    //save to the database
    await this.db.insert(otpTokens).values({
      code,
      email,
      userId: user.id,
      expiresAt: expiration,
      purpose: 'email_verification',
    });

    //send email
    await sendOtpEmail(email, code);

    return {
      success: true,
      message: 'Verfication code sent to your email',
    };
  }

  //verify OTP
  async verifyOtp(email: string, rawCode: string) {
    const code = rawCode.trim().toLowerCase();
    const now = new Date();

    await this.db.transaction(async (tx) => {
      // const get the code from the database
      const record = await tx.query.otpTokens.findFirst({
        where: {
          email,
          code,
          expiresAt: { gt: now },
          usedAt: { isNull: true },
          purpose: 'email_verification',
        },
        orderBy: { createdAt: 'desc' },
      });

      if (!record) {
        throw new BadRequestException('invalid or expired verification code');
      }

      //Burn the code
      await tx
        .update(otpTokens)
        .set({ usedAt: now })
        .where(eq(otpTokens.id, record.id));

      //update the user
      await tx
        .update(user)
        .set({
          emailVerified: true,
        })
        .where(eq(user.email, email));
    });

    return {
      success: true,
      message: 'Email succesfully verified',
      email,
    };
  }

  //reset password email
  async passwordReset(to: string) {}
}
