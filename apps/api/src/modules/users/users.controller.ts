import { Body, Controller, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from './user.interface.js';
import { UpdateMeDTO } from './dto/update-me.dto.js';
import { UsersService } from './users.service.js';
import { Can } from '@nestjs/authorization';

// Any signed-in user
@Can.Anyone()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** The signed-in user edits their own name or notification preference. */
  @Patch('me')
  updateMe(@CurrentUser() user: User, @Body() dto: UpdateMeDTO) {
    return this.usersService.updateMe(user, dto);
  }
}
