import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateMemoDto } from './dto/create-memo.dto.js';
import type { Database } from '../../database/relations.js';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  canTargetRoles,
  CREATOR_ROLES,
  getValidroles,
} from './constants/role-heirarchy.js';
import { memo } from '../../database/schema/index.js';
import { NotificationsService } from '../notifications/notifications.service.js';

@Injectable()
export class MemosService {
  private readonly logger = new Logger(MemosService.name);

  constructor(
    @InjectDrizzle()
    private readonly db: Database,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createMemo(userId: string, dto: CreateMemoDto) {
    const senderMembership = await this.db.query.member.findFirst({
      where: { userId },
      with: {
        institution: true,
        user: true, // use the user from the authentication context
      },
    });

    if (!senderMembership) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    const senderRole = senderMembership.role;

    //enforce creator authorization
    //TODO enforce the permissions using nest/authorization
    if (!CREATOR_ROLES.includes(senderRole as any)) {
      throw new ForbiddenException(
        `Members with the role "${senderRole}" are not authorized to create memos.`,
      );
    }

    //enforcing downward targets
    const isValidTarget = canTargetRoles(senderRole, dto.targetRoles);

    if (!isValidTarget) {
      const allowedRoles = getValidroles(senderRole);
      throw new BadRequestException(
        `Downwards targeting violation: As a "${senderRole}", you can only target: ${allowedRoles.join(', ')}.`,
      );
    }

    //save the memo to the database
    const [newMemo] = await this.db
      .insert(memo)
      .values({
        authorId: userId,
        content: dto.content,
        institutionId: senderMembership.institutionId,
        senderRoleSnapShot: senderRole,
        title: dto.title,
        targetScope: 'role', // come implement the rest later
        targetRoles: dto.targetRoles,
        status: 'published',
        priority: dto.priority || 'standard',
      })
      .returning();

    //fan out push notifications to targeted members in the background.
    //the memo is already persisted, so a queue failure must not fail the request.
    try {
      await this.notificationsService.enqueueMemoNotification({
        institutionId: newMemo.institutionId,
        memoId: newMemo.id,
        title: newMemo.title,
        senderName: senderMembership.user?.name ?? 'Unknown sender',
        targetRoles: dto.targetRoles,
      });
    } catch (error) {
      this.logger.error(
        `Failed to enqueue push dispatch for memo ${newMemo.id}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    return {
      success: true,
      message: 'Memo created and published successfully',
      memo: newMemo,
    };
  }

  //get my memo personal memos
  async getInboxMemos(userId: string) {
    const userMember = await this.db.query.member.findFirst({
      where: { userId },
    });

    if (!userMember) return [];

    const memos = await this.db.query.memo.findMany({
      where: {
        institutionId: userMember.institutionId,
        status: 'published',
      },
      orderBy: { createdAt: 'desc' },
      with: {
        author: {
          columns: {
            name: true,
          },
        },
      },
    });

    //only memos scoped to everyone or explicitly targeting the member's role
    return memos.filter(
      (row) =>
        row.targetScope === 'all' ||
        (row.targetRoles?.includes(userMember.role) ?? false),
    );
  }

  //get a single memo for the detail screen
  async getMemoById(userId: string, memoId: string) {
    const userMember = await this.db.query.member.findFirst({
      where: { userId },
    });

    if (!userMember) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    const memoRow = await this.db.query.memo.findFirst({
      where: { id: memoId },
      with: {
        author: {
          columns: {
            name: true,
          },
        },
      },
    });

    //hide memos from other institutions entirely
    if (!memoRow || memoRow.institutionId !== userMember.institutionId) {
      throw new NotFoundException('Memo not found.');
    }

    //drafts and archived memos are only visible to their author
    const isAuthor = memoRow.authorId === userId;
    if (memoRow.status !== 'published' && !isAuthor) {
      throw new NotFoundException('Memo not found.');
    }

    return memoRow;
  }
}
