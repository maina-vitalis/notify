import { Module } from '@nestjs/common';
import { MemosService } from './memos.service.js';
import { MemosController } from './memos.controller.js';

@Module({
  controllers: [MemosController],
  providers: [MemosService],
})
export class MemosModule {}
