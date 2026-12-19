import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  CurrentUser,
  Public,
  SignInService,
  TokenService,
} from '@nestjs/authentication';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../database/relations.js';
import { isInstitutionBlocked, type User } from '../users/user.interface.js';
import { CredentialsService } from './credentials.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { OtpService } from './otp.service.js';
import { SendOtpDto } from './dto/send-otp.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import { PasswordResetCodeService } from './password-reset.service.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import {
  ThrottleAuthAttempt,
  ThrottleEmailSend,
} from '../../config/throttle.js';
import { Can } from '@nestjs/authorization';

// Any signed-in user (routes marked @Public() need no sign-in)
@Can.Anyone()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
    private readonly tokenService: TokenService,
    private readonly otpService: OtpService,
    private readonly passwordResetService: PasswordResetCodeService,
    @InjectDrizzle() private readonly db: Database,
  ) {}

  /**
   * Registers a new user, automatically attaching them to the specified institution
   * with the default 'trainee' role, and signs them in.
   */
  @Public()
  @Post('sign-up')
  @ThrottleAuthAttempt()
  async signUp(@Body() body: RegisterDto) {
    const { user, member, institution } =
      await this.credentialsService.register(body);

    // Send the first verification code. Fire-and-forget: a mail failure
    // shouldn't fail sign-up, and the user can still tap Resend.
    void this.otpService.sendOtp(user.email).catch(() => {
      // OTP delivery failures are non-fatal here
    });

    return {
      message: 'Registration successful',
      user,
      member: {
        id: member.id,
        role: member.role,
      },

      institution: {
        id: institution.id,
        name: institution.name,
        code: institution.code,
      },
    };
  }

  /**
   * Checks a password sign-in for both web and mobile: valid credentials, an
   * institution that isn't suspended or closed, and a verified email (an
   * unverified user gets a fresh OTP and a 403 the clients route to the OTP screen).
   */
  private async verifySignIn({ email, password }: LoginDto): Promise<User> {
    const user = await this.credentialsService.verify(email, password);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (isInstitutionBlocked(user)) {
      throw new ForbiddenException(
        "Your institution's access has been suspended. Please contact support.",
      );
    }

    if (!user.emailVerified) {
      // fire-and-forget: the thrown verification error is the real response
      void this.otpService.sendOtp(user.email).catch(() => {
        // OTP delivery failures are non-fatal here
      });
      throw new ForbiddenException('please verify your email');
    }

    return user;
  }

  /** The user with their membership, in the shape every sign-in response shares. */
  private async getSignInProfile(user: User) {
    const membership = await this.db.query.member.findFirst({
      where: { userId: user.id },
      with: {
        institution: true,
        departments: { columns: { id: true, name: true, code: true } },
      },
    });

    return {
      membership,
      profile: {
        user,
        institution: membership?.institution ?? null,
        member: membership
          ? {
              id: membership.id,
              role: membership.role,
              departments: membership.departments,
            }
          : null,
      },
    };
  }

  /** Mobile only: the sign-in profile plus an access/refresh token pair. */
  private async issueTokensWithMembership(user: User) {
    const { membership, profile } = await this.getSignInProfile(user);

    const tokens = await this.tokenService.issue(user.id, {
      method: 'password',
      claims: {
        email: user.email,
        platformRole: user.platformRole,
        institutionId: membership?.institutionId,
        role: membership?.role,
      },
    });

    return { ...profile, ...tokens };
  }

  /**
   * Web sign-in (admin and super-admin dashboards): sets the HTTP-only
   * session cookie. No tokens: a token in the browser is readable by any
   * script on the page, the cookie isn't.
   */
  @Public()
  @Post('sign-in')
  @ThrottleAuthAttempt()
  @HttpCode(200)
  async signIn(@Body() body: LoginDto) {
    const user = await this.verifySignIn(body);

    await this.signInService.signIn(user.id, { method: 'password' });
    const { profile } = await this.getSignInProfile(user);

    return { message: 'Sign in successful', ...profile };
  }

  /**
   * Mobile sign-in: returns a short-lived access token and a rotating refresh
   * token. No cookie session is created.
   */
  @Public()
  @Post('token')
  @ThrottleAuthAttempt()
  @HttpCode(200)
  async token(@Body() body: LoginDto) {
    const user = await this.verifySignIn(body);
    return this.issueTokensWithMembership(user);
  }

  /**
   * Spends the given refresh token and returns a new access/refresh token pair.
   */
  @Public()
  @Post('token/refresh')
  @HttpCode(200)
  refresh(@Body('refreshToken') refreshToken: string) {
    return this.tokenService.refresh(refreshToken);
  }

  /**
   * Revokes the mobile client's refresh token family on logout.
   */
  @Public()
  @Post('token/revoke')
  @HttpCode(204)
  async revokeToken(@Body('refreshToken') refreshToken: string) {
    await this.tokenService.revoke(refreshToken);
  }

  /**
   * Returns current authenticated user profile and their active institution membership.
   * Also served at /auth/get-session.
   */
  @Get(['me', 'get-session'])
  async me(@CurrentUser() currentUser: User) {
    const membership = await this.db.query.member.findFirst({
      where: { userId: currentUser.id },
      with: {
        institution: true,
        departments: { columns: { id: true, name: true, code: true } },
      },
    });

    return {
      user: currentUser,
        institution: membership?.institution ?? null,
      member: membership
        ? {
            id: membership.id,
            role: membership.role,
            departments: membership.departments,
            notifyUrgentOnly: membership.notifyUrgentOnly,
          }
        : null,
    };
  }

  //Ends this browser's session and clears the session cookie.

  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    await this.signInService.signOut();
  }

  // Ends every session and refresh token family of the current user.
  @Post('sign-out-everywhere')
  @HttpCode(204)
  async signOutEverywhere(@CurrentUser('id') userId: string) {
    await this.signInService.signOutEverywhere(userId);
  }

  //send otp
  @Public()
  @Post(['send-otp', 'resend-otp'])
  @ThrottleEmailSend()
  @HttpCode(200)
  async sendOtp(@Body() dto: SendOtpDto) {
    return await this.otpService.sendOtp(dto.email);
  }

  //verify otp
  @Public()
  @Post('verify-otp')
  @ThrottleAuthAttempt()
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return await this.otpService.verifyOtp(dto.email, dto.code);
  }

  @Public()
  @Post('forgot-password')
  @ThrottleEmailSend()
  @HttpCode(202)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    // not awaited: respond before the lookup, so timing reveals nothing
    void this.passwordResetService.requestResetEmail(dto.email);
    return {
      success: true,
      message:
        'If an account exists for that email, a reset code has been sent.',
    };
  }

  // Sets a new password using the emailed code, then signs the user out everywhere.
  @Public()
  @Post('reset-password')
  @ThrottleAuthAttempt()
  @HttpCode(200)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.passwordResetService.resetPassword(
      dto.code,
      dto.email,
      dto.newPassword,
    );
  }

  /**
   * Changes the password, signs out every other device, and returns a fresh
   * token pair so the device that made the change stays signed in.
   */
  @Post('change-password')
  @HttpCode(200)
  async changePassword(
    @CurrentUser() user: User,
    @Body() dto: ChangePasswordDto,
  ) {
    await this.credentialsService.changePassword(
      user,
      dto.currentPassword,
      dto.newPassword,
    );

    // ends every session and refresh-token family, including this one...
    await this.signInService.signOutEverywhere(user.id);

    // ...so hand this device a new pair
    return {
      message: 'Password changed.',
      ...(await this.issueTokensWithMembership(user)),
    };
  }
}
