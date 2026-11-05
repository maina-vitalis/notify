import { Module } from '@nestjs/common';
import { SuperAdminController } from './super-admin.controller.js';

@Module({
  controllers: [SuperAdminController],
})
export class SuperAdminModule {}
