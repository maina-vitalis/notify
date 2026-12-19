import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  ParseUUIDPipe,
  Patch,
  Delete,
  Put,
} from '@nestjs/common';
import { MemosService } from './memos.service.js';
import { CreateMemoDto } from './dto/create-memo.dto.js';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';
import { UpdateMemoDto } from './dto/update-memo.dto.js';
import { CreateDraftDto, UpdateDraftDto } from './dto/draft-memo.dto.js';
import { Can } from '@nestjs/authorization';
import { InstitutionPolicy } from '../../policies/index.js';

// Any signed-in user; per-record checks live in the service
@Can.Anyone()
@Controller('memos')
export class MemosController {
  constructor(private readonly memosService: MemosService) {}

  @Post()
  @HttpCode(201)
  async create(
    @CurrentUser() user: User,
    @Body() createMemoDto: CreateMemoDto,
  ) {
    return this.memosService.createMemo(user.id, createMemoDto);
  }

  @Can(InstitutionPolicy, 'administer')
  @Get('institution')
  async getInstitutionMemos(@CurrentUser() user: User) {
    return this.memosService.getInstitutionMemos(user);
  }

  @Post('drafts')
  @HttpCode(201)
  async createDraft(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateDraftDto,
  ) {
    return this.memosService.createDraft(userId, dto);
  }

  @Get()
  async getMemos(@CurrentUser('id') userId: string) {
    return this.memosService.getInboxMemos(userId);
  }

  @Get('sent')
  async getSentMemos(@CurrentUser('id') userId: string) {
    return this.memosService.getSentMemos(userId);
  }

  @Get('saved')
  async getSavedMemos(@CurrentUser('id') userId: string) {
    return this.memosService.getSavedMemos(userId);
  }

  @Get(':id')
  async getMemo(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.getMemoById(userId, id);
  }

  @Post(':id/read')
  @HttpCode(200)
  async markAsRead(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) memoId: string,
  ) {
    return this.memosService.markAsRead(userId, memoId);
  }

  @Patch(':id')
  async updateMemo(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) memoId: string,
    @Body() dto: UpdateMemoDto,
  ) {
    return this.memosService.updateMemo(userId, memoId, dto);
  }

  @Post(':id/archive')
  @HttpCode(200)
  async archiveMemo(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.setArchived(user, id, true);
  }

  @Post(':id/restore')
  @HttpCode(200)
  async restoreMemo(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.setArchived(user, id, false);
  }

  @Get(':id/stats')
  async getMemoStats(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.getMemoStats(user, id);
  }

  @Patch('drafts/:id')
  async updateDrafts(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateDraftDto,
    @Param('id', ParseUUIDPipe) memoId: string,
  ) {
    return this.memosService.updateDraft(userId, memoId, dto);
  }

  @Post(':id/publish')
  @HttpCode(200)
  async publishDraft(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.publishDraft(userId, id);
  }

  @Delete(':id')
  async deleteDraft(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.deleteDraft(userId, id);
  }

  @Put(':id/save')
  async saveMemo(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.saveMemo(userId, id);
  }

  @Delete(':id/save')
  async unsaveMemo(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.unsaveMemo(userId, id);
  }
}
