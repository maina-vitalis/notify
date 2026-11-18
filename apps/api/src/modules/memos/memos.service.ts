import {
  BadRequestException,
  ForbiddenException,
  Injectable,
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

@Injectable()
export class MemosService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
  ) {}

  async createMemo(userId: string, dto: CreateMemoDto) {
    const senderMembership = await this.db.query.member.findFirst({
      where: { userId },
      with: {
        institution: true,
      },
    });

    if (!senderMembership) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    const senderRole = senderMembership.role;

    //enforce creator authorization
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

    //update to fetch memo targeted to the user role
    const memos = await this.db.query.memo.findMany({
      where: {
        institutionId: userMember.institutionId,
        status: 'published',
      },
      orderBy: { createdAt: 'desc' },
    });

    return memos;
  }
}
