import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { MemosService } from './memos.service.js';
import { CreateMemoDto } from './dto/create-memo.dto.js';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';
import { UpdateMemoDto } from './dto/update-memo.dto.js';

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

  @Get()
  async getMemos(@CurrentUser('id') userId: string) {
    return this.memosService.getInboxMemos(userId);
  }

  @Get('sent')
  async getSentMemos(@CurrentUser('id') userId: string) {
    return this.memosService.getSentMemos(userId);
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
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.setArchived(userId, id, true);
  }

  @Post(':id/restore')
  @HttpCode(200)
  async restoreMemo(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.setArchived(userId, id, false);
  }

  @Get(':id/stats')
  async getMemoStats(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.memosService.getMemoStats(userId, id);
  }
}
