import { Global, Module } from '@nestjs/common';
import { MailerService } from './mail.service.js';

@Global()
@Module({
  providers: [MailerService],
  exports: [MailerService],
})
export class MailerModule {}
