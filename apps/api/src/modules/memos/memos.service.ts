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
  canTargetAnyDepartment,
  canTargetRoles,
  CREATOR_ROLES,
  getValidroles,
  isMemoVisibleTo,
} from './constants/role-heirarchy.js';
import { memo, memoReads, memoSaves } from '../../database/schema/index.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { UpdateMemoDto } from './dto/update-memo.dto.js';
import { and, eq } from 'drizzle-orm';
import { CreateDraftDto, UpdateDraftDto } from './dto/draft-memo.dto.js';
import type { User } from '../users/user.interface.js';

@Injectable()
export class MemosService {
  private readonly logger = new Logger(MemosService.name);

  constructor(
    @InjectDrizzle()
    private readonly db: Database,
    private readonly notificationsService: NotificationsService,
  ) {}

  /** Checks the signed-in user is a school administrator; returns their institution. */
  private requireAdmin(user: User): string {
    if (user.memberRole !== 'admin' || !user.institutionId) {
      throw new ForbiddenException(
        'Only school administrators can oversee institution memos.',
      );
    }
    return user.institutionId;
  }

  /** An admin may moderate any sent memo in their own institution (never drafts). */
  private canModerate(
    user: User,
    memoRow: { institutionId: string; status: string },
  ) {
    return (
      user.memberRole === 'admin' &&
      user.institutionId === memoRow.institutionId &&
      memoRow.status !== 'draft'
    );
  }

  private async getAuthorizedSender(userId: string) {
    const sender = await this.db.query.member.findFirst({
      where: { userId },
      with: {
        user: { columns: { name: true } },
        departments: { columns: { id: true } },
      },
    });

    if (!sender) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    //TODO enforce the permissions using nest/authorization
    if (!CREATOR_ROLES.includes(sender.role as any)) {
      throw new ForbiddenException(
        `Members with the role "${sender.role}" are not authorized to create memos.`,
      );
    }

    return sender;
  }

  /** Validates who a memo goes to and returns the audience to store. */
  private async resolveAudience(
    sender: {
      role: string;
      institutionId: string;
      departments: { id: string }[];
    },
    targetRoles: string[],
    requestedDepartmentIds: string[],
  ) {
    if (!targetRoles.length) {
      throw new BadRequestException(
        'At least one target role must be selected.',
      );
    }

    //enforcing downward targets
    if (!canTargetRoles(sender.role, targetRoles)) {
      const allowedRoles = getValidroles(sender.role);
      throw new BadRequestException(
        `Downwards targeting violation: As a "${sender.role}", you can only target: ${allowedRoles.join(', ')}.`,
      );
    }

    const targetDepartmentIds = await this.resolveTargetDepartments(
      sender.institutionId,
      sender.role,
      sender.departments.map((d) => d.id),
      requestedDepartmentIds,
    );

    return {
      targetRoles,
      targetDepartmentIds,
      targetScope: targetDepartmentIds.length
        ? ('intersection' as const)
        : ('role' as const),
    };
  }

  /** Queues push notifications; a queue failure must not fail the request*/
  private async notifyAudience(
    published: {
      memoId: string;
      institutionId: string;
      title: string;
      targetRoles: string[];
      targetDepartmentIds: string[];
      priority: 'low' | 'standard' | 'urgent';
    },
    senderName: string,
  ) {
    try {
      await this.notificationsService.enqueueMemoNotification({
        institutionId: published.institutionId,
        memoId: published.memoId,
        title: published.title,
        senderName,
        targetRoles: published.targetRoles,
        targetDepartmentIds: published.targetDepartmentIds,
        priority: published.priority,
      });
    } catch (error: unknown) {
      this.logger.error(
        `Failed to enqueue push dispatch for memo ${published.memoId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async createMemo(userId: string, dto: CreateMemoDto) {
    const sender = await this.getAuthorizedSender(userId);
    const audience = await this.resolveAudience(
      sender,
      dto.targetRoles,
      dto.targetDepartmentIds,
    );

    //save the memo to the database
    const [newMemo] = await this.db
      .insert(memo)
      .values({
        authorId: userId,
        institutionId: sender.institutionId,
        senderRoleSnapShot: sender.role,
        title: dto.title,
        content: dto.content,
        priority: dto.priority || 'standard',
        status: 'published',
        ...audience,
      })
      .returning();

    //fan out push notifications to targeted members in the background.
    //the memo is already persisted, so a queue failure must not fail the request.
    await this.notifyAudience(
      {
        institutionId: newMemo.institutionId,
        memoId: newMemo.id,
        title: newMemo.title,
        targetRoles: audience.targetRoles,
        targetDepartmentIds: audience.targetDepartmentIds,
        priority: newMemo.priority,
      },
      sender.user?.name ?? 'Unknown sender',
    );

    return {
      success: true,
      message: 'Memo created and published successfully',
      memo: newMemo,
    };
  }

  //returns the member id
  private async requireMemberId(userId: string) {
    const userMember = await this.db.query.member.findFirst({
      where: { userId },
      columns: { id: true },
    });
    if (!userMember) {
      throw new ForbiddenException('You do not belong to an institution.');
    }
    return userMember.id;
  }

  /**
   * Validates the requested departments and applies the HOD rule:
   * HODs may only target their own departments, and default to them.
   */

  private async resolveTargetDepartments(
    institutionId: string,
    senderRole: string,
    senderDepartmentIds: string[],
    requestedIds: string[],
  ) {
    const uniqueIds = [...new Set(requestedIds)]; //departments being targeted

    if (!canTargetAnyDepartment(senderRole)) {
      if (!senderDepartmentIds.length) {
        throw new ForbiddenException(
          'You are not assigned to a department. Ask your administrator to add you to one before sending memos.',
        );
      }

      if (!uniqueIds.length) return senderDepartmentIds; //an early return

      if (!uniqueIds.every((id) => senderDepartmentIds.includes(id))) {
        throw new ForbiddenException(
          `As a "${senderRole}", you can only send memos to your own departments.`,
        );
      }

      return uniqueIds;
    }

    if (!uniqueIds.length) return [];

    const validDepartments = await this.db.query.department.findMany({
      where: { id: { in: uniqueIds }, institutionId },
      columns: { id: true },
    });

    if (validDepartments.length !== uniqueIds.length) {
      throw new BadRequestException(
        'One or more selected departments were not found in your institution.',
      );
    }

    return uniqueIds;
  }

  //get my memo personal memos
  async getInboxMemos(userId: string) {
    const userMember = await this.db.query.member.findFirst({
      where: { userId },
      with: { departments: { columns: { id: true } } },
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
        reads: {
          where: { memberId: userMember.id },
          columns: { readAt: true },
        },

        saves: {
          where: { memberId: userMember.id },
          columns: { savedAt: true },
        },
      },
    });

    //only memos whose role and department targeting include this member
    const memberDepartmentIds = userMember.departments.map((d) => d.id);
    return memos
      .filter((row) =>
        isMemoVisibleTo(row, userMember.role, memberDepartmentIds),
      )
      .map(({ reads, saves, ...row }) => ({
        ...row,
        isRead: reads.length > 0 || row.authorId === userId,
        isSaved: saves.length > 0,
      }));
  }

  //get a single memo for the detail screen
  async getMemoById(userId: string, memoId: string) {
    const userMember = await this.db.query.member.findFirst({
      where: { userId },
      with: { departments: { columns: { id: true } } },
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
        saves: {
          where: {
            memberId: userMember.id,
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

    //members outside the memo's audience cannot open it by id
    const memberDepartmentIds = userMember.departments.map((d) => d.id);
    if (
      !isAuthor &&
      !isMemoVisibleTo(memoRow, userMember.role, memberDepartmentIds)
    ) {
      throw new NotFoundException('Memo not found.');
    }

    const { saves, ...memoDetail } = memoRow;

    return { ...memoDetail, isSaved: saves.length > 0 };
  }

  //record that the current user has opened a memo
  async markAsRead(userId: string, memoId: string) {
    const memoRow = await this.getMemoById(userId, memoId);

    //authors are not part of their audience
    if (memoRow.authorId === userId) {
      return { success: true };
    }

    const userMember = await this.db.query.member.findFirst({
      where: { userId },
      columns: { id: true },
    });

    if (!userMember) {
      throw new ForbiddenException('You do not belong to an institution.');
    }

    //the first read wins subsequent reads do nothing
    await this.db
      .insert(memoReads)
      .values({
        memberId: userMember.id,
        memoId,
      })
      .onConflictDoNothing();

    return {
      success: true,
    };
  }

  //get the memos sent by the logged in user
  async getSentMemos(userId: string) {
    const memos = await this.db.query.memo.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
      with: {
        author: { columns: { name: true } },
        reads: { columns: { memberId: true } },
      },
    });

    return memos.map(({ reads, ...row }) => ({
      ...row,
      readCount: reads.length,
    }));
  }

  //Edit a memo
  async updateMemo(userId: string, memoId: string, dto: UpdateMemoDto) {
    const existing = await this.db.query.memo.findFirst({
      where: { id: memoId },
      columns: { id: true, authorId: true, status: true },
    });

    if (!existing || existing.authorId !== userId) {
      throw new NotFoundException('Memo not found');
    }

    if (existing.status === 'archived') {
      throw new BadRequestException('Archived memos cant be edited');
    }
    if (existing.status === 'draft') {
      throw new BadRequestException('Use the draft endpoint to edit drafts.');
    }

    const now = new Date();

    const [updated] = await this.db
      .update(memo)
      .set({
        title: dto.title,
        content: dto.content,
        priority: dto.priority,
        editedAt: now,
        updatedAt: now,
      })
      .where(eq(memo.id, memoId))
      .returning();

    return {
      success: true,
      message: 'Memo updated successfully',
      memo: updated,
    };
  }

  //authors can withdraw a memo from recipients, or bring it back
  async setArchived(user: User, memoId: string, archived: boolean) {
    const existing = await this.db.query.memo.findFirst({
      where: { id: memoId },
      columns: { id: true, authorId: true, status: true, institutionId: true },
    });

    if (
      !existing ||
      (existing.authorId !== user.id && !this.canModerate(user, existing))
    ) {
      throw new NotFoundException('Memo not found.');
    }

    //only published memos can be archived, and only archived ones restored
    const from = archived ? 'published' : 'archived';
    const to = archived ? 'archived' : 'published';

    if (existing.status !== from) {
      throw new BadRequestException(
        archived
          ? 'Only published memos can be archived.'
          : 'Only archived memos can be restored.',
      );
    }

    const [updated] = await this.db
      .update(memo)
      .set({ status: to, updatedAt: new Date() })
      .where(eq(memo.id, memoId))
      .returning();

    return {
      success: true,
      message: archived ? 'Memo archived.' : 'Memo restored.',
      memo: updated,
    };
  }

  //who has and hasnt read my memo
  // if ever scales move the filter to SQL
  async getMemoStats(user: User, memoId: string) {
    const memoRow = await this.db.query.memo.findFirst({
      where: { id: memoId },
      with: {
        reads: {
          orderBy: { readAt: 'desc' },
          columns: { readAt: true },
          with: {
            member: {
              columns: { id: true, role: true },
              with: { user: { columns: { name: true } } },
            },
          },
        },
      },
    });

    if (
      !memoRow ||
      (memoRow.authorId !== user.id && !this.canModerate(user, memoRow))
    ) {
      throw new NotFoundException('Memo not found');
    }

    //every one the memo targets
    const members = await this.db.query.member.findMany({
      where: {
        institutionId: memoRow.institutionId,
      },
      columns: {
        id: true,
        role: true,
        userId: true,
      },

      with: {
        user: {
          columns: {
            name: true,
          },
        },

        departments: {
          columns: {
            id: true,
          },
        },
      },
    });

    const audience = members.filter(
      (member) =>
        member.userId !== memoRow.authorId &&
        isMemoVisibleTo(
          memoRow,
          member.role,
          member.departments.map((d) => d.id),
        ),
    );

    const readers = memoRow.reads.map((r) => ({
      memberId: r.member.id,
      name: r.member.user?.name ?? 'Unknown member',
      role: r.member.role,
      readAt: r.readAt,
    }));

    const readerIds = new Set(readers.map((r) => r.memberId));
    const notRead = audience
      .filter((m) => !readerIds.has(m.id))
      .map((m) => ({
        memberId: m.id,
        name: m.user?.name ?? 'Unknown member',
        role: m.role,
      }));

    return {
      memoId: memoRow.id,
      audienceCount: audience.length,
      readCount: readers.length,
      readers,
      notRead,
    };
  }

  //save a memo without sending it: only the title is required
  async createDraft(userId: string, dto: CreateDraftDto) {
    const sender = await this.getAuthorizedSender(userId);

    const [draft] = await this.db
      .insert(memo)
      .values({
        authorId: userId,
        institutionId: sender.institutionId,
        senderRoleSnapShot: sender.role,
        title: dto.title,
        content: dto.content ?? '',
        priority: dto.priority ?? 'standard',
        targetRoles: dto.targetRoles ?? [],
        targetDepartmentIds: dto.targetDepartmentIds ?? [],
        status: 'draft',
      })
      .returning();

    return { success: true, message: 'Draft saved', memo: draft };
  }

  //edit a draft, including who it will go to
  async updateDraft(userId: string, memoId: string, dto: UpdateDraftDto) {
    const existing = await this.db.query.memo.findFirst({
      where: { id: memoId },
      columns: { id: true, authorId: true, status: true },
    });

    if (!existing || existing.authorId !== userId) {
      throw new NotFoundException('Memo not found.');
    }

    if (existing.status !== 'draft') {
      throw new BadRequestException('Only drafts can be edited this way.');
    }

    const [updated] = await this.db
      .update(memo)
      .set({
        title: dto.title,
        content: dto.content,
        priority: dto.priority,
        targetRoles: dto.targetRoles,
        targetDepartmentIds: dto.targetDepartmentIds,
        updatedAt: new Date(),
      })
      .where(eq(memo.id, memoId))
      .returning();

    return { success: true, message: 'Draft updated', memo: updated };
  }

  //validate a draft fully, send it, and notify its audience
  async publishDraft(userId: string, memoId: string) {
    const sender = await this.getAuthorizedSender(userId);

    const draft = await this.db.query.memo.findFirst({
      where: { id: memoId },
    });

    if (!draft || draft.authorId !== userId) {
      throw new NotFoundException('Memo not found.');
    }

    if (draft.status !== 'draft') {
      throw new BadRequestException('Only drafts can be published.');
    }

    if (!draft.content.trim()) {
      throw new BadRequestException('Add some content before publishing.');
    }

    const audience = await this.resolveAudience(
      sender,
      draft.targetRoles,
      draft.targetDepartmentIds,
    );

    const now = new Date();
    const [published] = await this.db
      .update(memo)
      .set({
        status: 'published',
        senderRoleSnapShot: sender.role,
        createdAt: now, // show the publish time, not when the draft was started
        updatedAt: now,
        ...audience,
      })
      .where(and(eq(memo.id, memoId), eq(memo.status, 'draft')))
      .returning();

    //another request published it between our read and this update
    if (!published) {
      throw new BadRequestException('Only drafts can be published.');
    }

    await this.notifyAudience(
      {
        memoId: published.id,
        institutionId: published.institutionId,
        title: published.title,
        targetRoles: published.targetRoles,
        targetDepartmentIds: published.targetDepartmentIds,
        priority: published.priority,
      },
      sender.user?.name ?? 'Unknown sender',
    );

    return { success: true, message: 'Memo published', memo: published };
  }

  //drafts can be thrown away; published memos are only ever archived
  async deleteDraft(userId: string, memoId: string) {
    const deleted = await this.db
      .delete(memo)
      .where(
        and(
          eq(memo.id, memoId),
          eq(memo.authorId, userId),
          eq(memo.status, 'draft'),
        ),
      )
      .returning({ id: memo.id });

    if (!deleted.length) {
      throw new NotFoundException('Draft not found.');
    }

    return { success: true, message: 'Draft deleted' };
  }

  //get sent memos used by the admin for regulation
  async getInstitutionMemos(user: User) {
    const institutionId = this.requireAdmin(user);

    const [memos, members] = await Promise.all([
      this.db.query.memo.findMany({
        where: {
          institutionId,
          status: { in: ['published', 'archived'] },
        },
        orderBy: { createdAt: 'desc' },
        with: {
          author: { columns: { name: true } },
          reads: { columns: { memberId: true } },
        },
      }),

      this.db.query.member.findMany({
        where: { institutionId },
        columns: { userId: true, role: true },
        with: { departments: { columns: { id: true } } },
      }),
    ]);

    //flatten each member's departments once, not once per memo
    const people = members.map((m) => ({
      userId: m.userId,
      role: m.role,
      departmentIds: m.departments.map((d) => d.id),
    }));

    return memos.map(({ reads, ...row }) => ({
      ...row,
      readCount: reads.length,
      audienceCount: people.filter(
        (p) =>
          p.userId !== row.authorId &&
          isMemoVisibleTo(row, p.role, p.departmentIds),
      ).length,
    }));
  }

  //Bookmarks a published memo an d no saving twice
  async saveMemo(userId: string, memoId: string) {
    const memoRow = await this.getMemoById(userId, memoId);

    if (memoRow.status !== 'published') {
      throw new BadRequestException('Only published memos can be saved.');
    }

    const memberId = await this.requireMemberId(userId);
    await this.db
      .insert(memoSaves)
      .values({
        memberId,
        memoId,
      })
      .onConflictDoNothing();

    return {
      saved: true,
    };
  }

  //unsave a memo
  async unsaveMemo(userId: string, memoId: string) {
    const memberId = await this.requireMemberId(userId);
    await this.db
      .delete(memoSaves)
      .where(
        and(eq(memoSaves.memoId, memoId), eq(memoSaves.memberId, memberId)),
      );

    return { saved: false };
  }

  //get saved memos
  async getSavedMemos(userId: string) {
    const userMember = await this.db.query.member.findFirst({
      where: { userId },
      with: {
        departments: { columns: { id: true } },
      },
    });

    if (!userMember) return [];
    const saves = await this.db.query.memoSaves.findMany({
      where: { memberId: userMember.id },
      orderBy: { savedAt: 'desc' },
      with: {
        memo: {
          with: {
            author: {
              columns: { name: true },
            },
            reads: {
              where: { memberId: userMember.id },
              columns: { readAt: true },
            },
          },
        },
      },
    });

    const memberDepartmentIds = userMember.departments.map((d) => d.id);
    return saves
      .filter(
        ({ memo }) =>
          memo.status === 'published' &&
          (memo.authorId === userId ||
            isMemoVisibleTo(memo, userMember.role, memberDepartmentIds)),
      )
      .map(({ savedAt, memo: { reads, ...memo } }) => ({
        ...memo,
        isRead: reads.length > 0 || memo.authorId === userId,
        isSaved: true,
        savedAt,
      }));
  }
}
