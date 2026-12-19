import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ForbiddenException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';
import {
  DeactivatePushTokenDto,
  RegisterPushTokenDto,
} from './dto/push-token.dto.js';
import { Can } from '@nestjs/authorization';

// Any signed-in user
@Can.Anyone()
@Controller('notification')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('token')
  @HttpCode(HttpStatus.NO_CONTENT)
  async registerToken(
    @CurrentUser() user: User,
    @Body() dto: RegisterPushTokenDto,
  ) {
    if (!user.institutionId || !user.memberId) {
      throw new ForbiddenException(
        'Institutional membership is required to register push tokens',
      );
    }

    await this.notificationsService.registerToken(
      user.institutionId,
      user.memberId,
      dto.token,
      dto.platform,
      dto.deviceId,
    );
  }

  //Delete the token
  @Delete('token')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deactivateToken(
    @CurrentUser() user: User,
    @Body() dto: DeactivatePushTokenDto,
  ) {
    if (!user.memberId) {
      throw new ForbiddenException('Institutional membership is required');
    }

    await this.notificationsService.deactivateMemberToken(
      user.memberId,
      dto.token,
      dto.deviceId,
    );
  }
}
