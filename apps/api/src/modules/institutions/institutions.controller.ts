import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import { SuperAdminGuard } from '../admin/guards/super-admin.guard.js';
import { CurrentUser, Public } from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';
import { AddDomainDTO } from './dto/add-domain.dto.js';
import { LookupInstitutionDTO } from './dto/lookup-institution.dto.js';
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

  // Used by mobile sign-up to show the departments of the institution
  // matching the email domain before the account exists
  @Public()
  @Get('lookup')
  lookupInstitution(@Query() query: LookupInstitutionDTO) {
    return this.institutionsService.lookupInstitutionByEmail(query.email);
  }

  @Public()
  @Get('invitation')
  getInvitationDetails(@Req() req: any) {
    const token = req.query.token as string;
    return this.institutionsService.getInvitationDetails(token);
  }

  // Only a super admin or an admin of this institution may manage its domains
  @Post(':id/domains')
  addDomain(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) institutionId: string,
    @Body() dto: AddDomainDTO,
  ) {
    return this.institutionsService.addDomain(user, institutionId, dto.domain);
  }

  @Get(':id/domains')
  listDomains(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) institutionId: string,
  ) {
    return this.institutionsService.listDomains(user, institutionId);
  }
}
