import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { MembersService } from './members.service.js';
import { CompleteRegistrationDTO } from './dto/complete-registration.dto.js';
import { UpdateMemberRoleDTO } from './dto/update-member-role.dto.js';
import { SetMemberDepartmentsDTO } from './dto/set-member-departments.dto.js';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { InstitutionPolicy } from '../../policies/index.js';

@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Can(InstitutionPolicy, 'administer')
  @Get()
  listMembers(@Req() req: any) {
    return this.membersService.listMembers(req.user.id);
  }

  @Can(InstitutionPolicy, 'administer')
  @Patch(':id/role')
  updateRole(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMemberRoleDTO,
  ) {
    return this.membersService.updateMemberRole(req.user.id, id, dto.role);
  }

  @Can(InstitutionPolicy, 'administer')
  @Put(':id/departments')
  setDepartments(
    @CurrentUser('id') loggedInUserId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetMemberDepartmentsDTO,
  ) {
    return this.membersService.setMemberDepartments(
      loggedInUserId, // the logged in admin
      id,
      dto.departmentIds,
    );
  }

  @Can.Anyone()
  @Post('complete-registration')
  async completeRegistration(
    @Req() req: any,
    @Body() dto?: CompleteRegistrationDTO,
  ) {
    const resolvedUser = req.user;

    if (!resolvedUser?.id || !resolvedUser?.email) {
      throw new UnauthorizedException(
        'Authentication required to complete registration.',
      );
    }

    return this.membersService.completeRegistration(resolvedUser, dto);
  }
}
