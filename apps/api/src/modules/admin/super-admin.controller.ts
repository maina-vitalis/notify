import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { superAdminGuard } from './super-admin.guard.js';

@Controller('admin')
@UseGuards(superAdminGuard)
export class SuperAdminController {
  @Get('ping')
  ping(@Req() req: any) {
    return { ok: true, email: req.platformAdmin.email };
  }
}
