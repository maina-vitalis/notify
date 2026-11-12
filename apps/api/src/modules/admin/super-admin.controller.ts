import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { SuperAdminGuard } from './super-admin.guard.js';

@Controller('admin')
@UseGuards(SuperAdminGuard)
export class SuperAdminController {
  @Get('ping')
  ping(@Req() req: any) {
    return {
      ok: true,
      email: req.platformAdmin.email,
      platformRole: req.platformAdmin.platformRole,
    };
  }
}
