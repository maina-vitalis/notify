import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validateEnv } from './config/env.validation.js';
import { SuperAdminModule } from './modules/admin/super-admin.module.js';
import { InstitutionsModule } from './modules/institutions/institutions.module.js';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { DEFAULT_THROTTLE } from './config/throttle.js';
import { ZodValidationPipe } from 'nestjs-zod';
import { MailerModule } from './modules/mail/mail.module.js';
import { MembersModule } from './modules/members/members.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { relations } from './database/relations.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { getTrustedOrigins } from './config/cors.js';
import { MemosModule } from './modules/memos/memos.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { DepartmentsModule } from './modules/departments/departments.module.js';
import { BullModule } from '@nestjs/bullmq';
import { AuthorizationModule } from '@nestjs/authorization';
import { InstitutionPolicy, PlatformPolicy } from './policies/index.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: validateEnv,
      isGlobal: true,
    }),
    DrizzleModule.forRoot({
      drizzle,
      connection: {
        connectionString: process.env.DATABASE_URL!,
        ssl: process.env.DATABASE_URL?.includes('localhost')
          ? false
          : { rejectUnauthorized: false },
      },
      relations,
    }),

    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        session: {
          absoluteTtl: '14d',
          idleTtl: '3d',
          trustedOrigins: getTrustedOrigins(),
          cookie: {
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
          },
          metadata: (req) => ({ userAgent: req.headers['user-agent'] }),
        },
        accessToken: {
          key: config.getOrThrow<string>('JWT_SECRET'),
          issuer: 'notify-api',
          audience: 'notify',
          ttl: '15m',
        },
        refreshToken: {
          ttl: '30d',
        },
      }),
    }),

    // Deny by default: every route needs @Public(), @Can.Anyone() or @Can(...)
    AuthorizationModule.forRoot({
      policies: [PlatformPolicy, InstitutionPolicy],
    }),

    ThrottlerModule.forRoot({
      throttlers: [DEFAULT_THROTTLE],
      errorMessage: 'Too many requests. Please wait a moment and try again.',
    }),

    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl = configService.getOrThrow<string>('REDIS_URL');
        const parsed = new URL(redisUrl);
        return {
          connection: {
            host: parsed.hostname,
            port: Number(parsed.port || 6379),
            username: parsed.username || undefined,
            password: parsed.password || undefined,
            ...(parsed.protocol === 'rediss:' && {
              tls: { rejectUnauthorized: false }, // Heroku Redis uses a self-signed cert
            }),
            maxRetriesPerRequest: null,
            enableReadyCheck: false,
          },

          prefix: 'notify:bull',
        };
      },
    }),
    UsersModule,
    AuthModule,
    SuperAdminModule,
    InstitutionsModule,
    MailerModule,
    MembersModule,
    MemosModule,
    NotificationsModule,
    DepartmentsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
