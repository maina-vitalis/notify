import { Module } from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';
import { InstitutionsController } from './institutions.controller.js';

@Module({
  controllers: [InstitutionsController],
  providers: [InstitutionsService],
})
export class InstitutionsModule {}
