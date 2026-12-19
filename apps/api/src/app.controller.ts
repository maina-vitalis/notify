import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { AppService } from './app.service.js';
import { Public } from '@nestjs/authentication';
import { SkipThrottle } from '@nestjs/throttler';

@Public()
@Controller({ version: VERSION_NEUTRAL })
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Platform probes shouldn't count against anyone's limit
  @SkipThrottle()
  @Get('health')
  getHello() {
    return this.appService.getHello();
  }
}
