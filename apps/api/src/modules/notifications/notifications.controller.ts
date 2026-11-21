import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';
import { RegisterPushTokenDto } from './dto/push-token.dto.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  async registerToken(
    @CurrentUser() user: User,
    @Body() dto: RegisterPushTokenDto,
  ) {}
}
