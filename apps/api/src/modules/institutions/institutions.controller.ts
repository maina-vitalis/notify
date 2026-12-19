import {
  Controller,
  ExecutionContext,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
  Req,
  Query,
} from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import { Can } from '@nestjs/authorization';
import { InstitutionPolicy, PlatformPolicy } from '../../policies/index.js';
import { Public } from '@nestjs/authentication';
import { AddDomainDTO } from './dto/add-domain.dto.js';
import { LookupInstitutionDTO } from './dto/lookup-institution.dto.js';
import { AcceptInvitationDTO } from './dto/accept-invitation.dto.js';

/** Reads the :id route param for the domain checks (a raw string: pipes haven't run). */
const institutionIdParam = (context: ExecutionContext): [string] => [
  context.switchToHttp().getRequest().params.id,
];

@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  @Can(PlatformPolicy, 'administer')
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
  @Can(InstitutionPolicy, 'manageDomains', institutionIdParam)
  @Post(':id/domains')
  addDomain(
    @Param('id', ParseUUIDPipe) institutionId: string,
    @Body() dto: AddDomainDTO,
  ) {
    return this.institutionsService.addDomain(institutionId, dto.domain);
  }

  @Can(InstitutionPolicy, 'manageDomains', institutionIdParam)
  @Get(':id/domains')
  listDomains(@Param('id', ParseUUIDPipe) institutionId: string) {
    return this.institutionsService.listDomains(institutionId);
  }
}
