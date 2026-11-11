import {
  Body,
  Controller,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { MembersService } from './members.service.js';
import { CompleteRegistrationDTO } from './dto/complete-registration.dto.js';

@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Post('complete-registration')
  async completeRegistration(
    @Req() req: any,
    @Body() dto?: CompleteRegistrationDTO,
  ) {
    let resolvedUser = req.user;

    // Fallback: If cookie-based session wasn't detected by AuthGuard,
    // verify the bearer token or sessionToken explicitly from headers or body
    if (!resolvedUser?.id) {
      const authHeader =
        req.headers?.authorization || req.headers?.Authorization;
      const token = authHeader || dto?.sessionToken;
      if (token) {
        resolvedUser = await this.membersService.getUserFromSessionToken(token);
      }
    }

    if (!resolvedUser?.id || !resolvedUser?.email) {
      throw new UnauthorizedException(
        'Authentication required to complete registration.',
      );
    }

    return this.membersService.completeRegistration(resolvedUser, dto);
  }
}
