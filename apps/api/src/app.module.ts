import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.validation.js';
import { SuperAdminModule } from './modules/admin/super-admin.module.js';
import { InstitutionsModule } from './modules/institutions/institutions.module.js';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { ZodValidationPipe } from 'nestjs-zod';
import { MailerModule } from './modules/mail/mail.module.js';
import { MembersModule } from './modules/members/members.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { relations } from './database/relations.js';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard.js';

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
    AuthModule,
    SuperAdminModule,
    InstitutionsModule,
    MailerModule,
    MembersModule,
    UsersModule,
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
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
