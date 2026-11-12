import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { MembersService } from './members.service.js';
import { CompleteRegistrationDTO } from './dto/complete-registration.dto.js';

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
    @Param('id') id: string,
    @Body('role') role: any,
  ) {
    return this.membersService.updateMemberRole(req.user.id, id, role);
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
