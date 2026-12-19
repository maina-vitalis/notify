import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { InstitutionPolicy } from '../../policies/index.js';
import { DepartmentsService } from './departments.service.js';
import { CreateDepartmentDto } from './dto/create-department.dto.js';
import { UpdateDepartmentDto } from './dto/update-department.dto.js';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  // Any member: the mobile app lists departments for memo targeting
  @Can.Anyone()
  @Get()
  listDepartments(@CurrentUser('id') userId: string) {
    return this.departmentsService.listDepartments(userId);
  }

  @Can(InstitutionPolicy, 'administer')
  @Post()
  createDepartment(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateDepartmentDto,
  ) {
    return this.departmentsService.createDepartment(userId, dto);
  }

  @Can(InstitutionPolicy, 'administer')
  @Patch(':id')
  updateDepartment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDepartmentDto,
  ) {
    return this.departmentsService.updateDepartment(userId, id, dto);
  }

  @Can(InstitutionPolicy, 'administer')
  @Delete(':id')
  deleteDepartment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.departmentsService.deleteDepartment(userId, id);
  }
}
