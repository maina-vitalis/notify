import { Module } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { CredentialsService } from './credentials.service.js';
import { DrizzleAuthenticationStore } from './drizzle-authentication.store.js';
import { SessionAuth } from './providers/session-auth.provider.js';
import { JwtAuth } from './providers/jwt-auth.provider.js';
import { OtpService } from './otp.service.js';
import { PasswordResetCodeService } from './password-reset.service.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    {
      provide: PasswordHasher,
      useFactory: () => new PasswordHasher(),
    },
    CredentialsService,
    SessionAuth,
    JwtAuth,
    DrizzleAuthenticationStore,
    OtpService,
    PasswordResetCodeService,
  ],
  exports: [CredentialsService, UsersModule, OtpService],
})
export class AuthModule {}
