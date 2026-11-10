import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import { currentUser } from '../auth/decorators/current-user.decorator.js';
import { UserAdminGuard } from '../auth/guards/user-admin.guard.js';

@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  @UseGuards(UserAdminGuard)
  @Post('provision')
  provisionInstitution(
    @Body() createInstitutionDto: ProvisionDTO,
    @currentUser('id') userId: string,
  ) {
    return this.institutionsService.provisionInstitution(
      createInstitutionDto,
      userId,
    );
  }

  @Get()
  findAll() {
    return this.institutionsService.getInvitationDetails('');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.institutionsService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.institutionsService.remove(+id);
  }
}
