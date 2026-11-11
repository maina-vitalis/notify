import { Controller, Get, Post } from '@nestjs/common';
import { MembersService } from './members.service.js';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Post('complete-registration')
  completeRegistration() {
    return this.membersService.completeRegistration();
  }
}
