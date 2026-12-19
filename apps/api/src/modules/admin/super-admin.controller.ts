import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { SuperAdminService } from './super-admin.service.js';
import { UpdateInstitutionStatusDTO } from './dto/update-institution-status.dto.js';
import { PlatformPolicy } from '../../policies/index.js';
import { ListUsersQueryDTO } from './dto/list-users-query.dto.js';

@Controller('admin')
@Can(PlatformPolicy, 'administer')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get('stats')
  getStats() {
    return this.superAdminService.getStats();
  }

  @Get('institutions')
  listInstitutions() {
    return this.superAdminService.listInstitutions();
  }

  @Patch('institutions/:id/status')
  updateInstitutionStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateInstitutionStatusDTO,
  ) {
    return this.superAdminService.updateInstitutionStatus(id, dto);
  }

  @Get('users')
  listUsers(@Query() query: ListUsersQueryDTO) {
    return this.superAdminService.listUsers(query);
  }

  @Get('invitations')
  listInvitations() {
    return this.superAdminService.listInvitations();
  }
}
