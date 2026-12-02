import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { MembersService } from './members.service.js';
import { CompleteRegistrationDTO } from './dto/complete-registration.dto.js';
import { UpdateMemberRoleDTO } from './dto/update-member-role.dto.js';

@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get()
  listMembers(@Req() req: any) {
    return this.membersService.listMembers(req.user.id);
  }

  @Patch(':id/role')
  updateRole(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMemberRoleDTO,
  ) {
    return this.membersService.updateMemberRole(req.user.id, id, dto.role);
  }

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
