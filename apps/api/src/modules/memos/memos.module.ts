import { Module } from '@nestjs/common';
import { MemosService } from './memos.service.js';
import { MemosController } from './memos.controller.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [NotificationsModule],
  controllers: [MemosController],
  providers: [MemosService],
})
export class MemosModule {}
