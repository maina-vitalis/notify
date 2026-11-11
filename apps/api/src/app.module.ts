import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.validation.js';
import { auth } from './modules/auth/auth.js';
import { DatabaseModule } from './database/database.module.js';
import { SuperAdminModule } from './modules/admin/super-admin.module.js';
import { InstitutionsModule } from './modules/institutions/institutions.module.js';
import { APP_PIPE } from '@nestjs/core';
import { ZodValidationPipe } from 'nestjs-zod';
import { MailerModule } from './modules/mail/mail.module.js';
import { MembersModule } from './modules/members/members.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: validateEnv,
      isGlobal: true,
    }),

    AuthModule.forRoot({
      auth,
      bodyParser: {
        json: { limit: '2mb' },
        urlencoded: { limit: '2mb', extended: true },
        rawBody: true,
      },
    }),
    DatabaseModule,
    SuperAdminModule,
    InstitutionsModule,
    MailerModule,
    MembersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
  ],
})
export class AppModule {}
