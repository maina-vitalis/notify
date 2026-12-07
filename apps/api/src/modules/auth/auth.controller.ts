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
  async signUp(@Body() body: RegisterDto) {
    const { user, member, institution } =
      await this.credentialsService.register(body);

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
   * Web / Super Admin sign-in: sets an HTTP-only __Host-sid session cookie.
   */
  @Public()
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() body: LoginDto) {
    const user = await this.credentialsService.verify(
      body.email,
      body.password,
    );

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

    await this.signInService.signIn(user.id, {
      method: 'password',
    });

    const membership = await this.db.query.member.findFirst({
      where: { userId: user.id },
      with: {
        institution: true,
        departments: { columns: { id: true, name: true, code: true } },
      },
    });

    // Also issue access token so clients that prefer bearer tokens can use it
    const tokenResult = await this.tokenService.issue(user.id, {
      method: 'password',
      claims: {
        email: user.email,
        platformRole: user.platformRole,
        institutionId: membership?.institutionId,
        role: membership?.role,
      },
    });

    return {
      message: 'Sign in successful',
      user,
      institution: membership?.institution ?? null,
      member: membership
        ? {
            id: membership.id,
            role: membership.role,
            departments: membership.departments,
          }
        : null,
      ...tokenResult,
    };
  }

  // Alias for client compatibility
  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() body: LoginDto) {
    return this.signIn(body);
  }

  // todo  check whelther its being used somewhere else
  /**
   * Mobile sign-in: returns short-lived access token and rotating refresh token.
   */
  @Public()
  @Post('token')
  @HttpCode(200)
  async token(@Body() body: LoginDto) {
    const user = await this.credentialsService.verify(
      body.email,
      body.password,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (isInstitutionBlocked(user)) {
      throw new ForbiddenException(
        "Your institution's access has been suspended. Please contact support.",
      );
    }

    const membership = await this.db.query.member.findFirst({
      where: { userId: user.id },
      with: {
        institution: true,
        departments: { columns: { id: true, name: true, code: true } },
      },
    });

    const tokens = await this.tokenService.issue(user.id, {
      method: 'password',
      claims: {
        email: user.email,
        platformRole: user.platformRole,
        institutionId: membership?.institutionId,
        role: membership?.role,
      },
    });

    return {
      user,
      member: membership
        ? {
            id: membership.id,
            role: membership.role,
            departments: membership.departments,
          }
        : null,
      institution: membership?.institution ?? null,
      ...tokens,
    };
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
          }
        : null,
    };
  }

  /**
   * Ends this browser's session and clears the session cookie.
   */
  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    await this.signInService.signOut();
  }

  /**
   * Ends every session and refresh token family of the current user.
   */
  @Post('sign-out-everywhere')
  @HttpCode(204)
  async signOutEverywhere(@CurrentUser('id') userId: string) {
    await this.signInService.signOutEverywhere(userId);
    await this.tokenService.revokeAll(userId);
  }

  //send otp
  @Public()
  @Post(['send-otp', 'resend-otp'])
  @HttpCode(200)
  async sendOtp(@Body() dto: SendOtpDto) {
    return await this.otpService.sendOtp(dto.email);
  }

  //verify otp
  @Public()
  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return await this.otpService.verifyOtp(dto.email, dto.code);
  }

  @Public()
  @Post('forgot-password')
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

  /**
   * Sets a new password using the emailed code, then signs the user out everywhere.
   */
  @Public()
  @Post('reset-password')
  @HttpCode(200)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.passwordResetService.resetPassword(
      dto.code,
      dto.email,
      dto.newPassword,
    );
  }
}
