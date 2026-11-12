import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import { SuperAdminGuard } from '../admin/super-admin.guard.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { AcceptInvitationDTO } from './dto/accept-invitation.dto.js';

@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  @UseGuards(SuperAdminGuard)
  @Post('provision')
  provisionInstitution(
    @Body() createInstitutionDto: ProvisionDTO,
    @Req() req: any,
  ) {
    return this.institutionsService.provisionInstitution(
      createInstitutionDto,
      req.user.id,
    );
  }

  @Public()
  @Post('accept-invitation')
  acceptInvitation(@Body() dto: AcceptInvitationDTO) {
    return this.institutionsService.acceptInvitation(dto);
  }

  @Public()
  @Get('invitation')
  getInvitationDetails(@Req() req: any) {
    const token = req.query.token as string;
    return this.institutionsService.getInvitationDetails(token);
  }
}
