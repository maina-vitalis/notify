import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { InstitutionsService } from './institutions.service.js';
import { ProvisionDTO } from './dto/provision-institution.dto.js';
import { currentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  @Post('provision')
  create(
    @Body() createInstitutionDto: ProvisionDTO,
    @currentUser('id') userId: string,
  ) {
    return this.institutionsService.provision(createInstitutionDto, userId);
  }

  @Get()
  findAll() {
    return this.institutionsService.findAll();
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
