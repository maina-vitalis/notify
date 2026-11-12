import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import { SuperAdminGuard } from '../admin/super-admin.guard.js';
import { Public } from '@nestjs/authentication';
import { AcceptInvitationDTO } from './dto/accept-invitation.dto.js';

@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  // @UseGuards(SuperAdminGuard)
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

  @Post(':id/domains')
  addDomain(
    @Param('id') institutionId: string,
    @Body('domain') domain: string,
  ) {
    return this.institutionsService.addDomain(institutionId, domain);
  }

  @Get(':id/domains')
  listDomains(@Param('id') institutionId: string) {
    return this.institutionsService.listDomains(institutionId);
  }
}
