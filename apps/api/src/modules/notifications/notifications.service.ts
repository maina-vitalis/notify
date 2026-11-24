import { Injectable } from '@nestjs/common';
import type { Database } from '../../database/relations.js';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import {
  DispatchMemoJobData,
  NOTIFICATION_JOBS,
  NOTIFICATIONS_QUEUE,
} from './constants/notification.constants.js';
import { pushTokens } from '../../database/schema/index.js';
import { and, eq } from 'drizzle-orm';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectDrizzle()
    private readonly db: Database,
    @InjectQueue(NOTIFICATIONS_QUEUE)
    private readonly notificationsQueue: Queue,
  ) {}
  //TODO  inject the authentication context and use that
  async registerToken(
    institutionId: string,
    memberId: string,
    token: string,
    platform: 'ios' | 'android',
    deviceId: string,
  ) {
    //reclaim the token if the device was being used by another account
    await this.db
      .update(pushTokens)
      .set({ isActive: false })
      .where(
        and(
          eq(pushTokens.token, token),
          eq(pushTokens.isActive, true),
          eq(pushTokens.deviceId, deviceId),
        ),
      );

    //update the token
    await this.db
      .insert(pushTokens)
      .values({
        institutionId,
        memberId,
        platform,
        token,
        deviceId,
        isActive: true,
        lastUsedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: pushTokens.token,
        set: {
          institutionId,
          platform,
          memberId,
          deviceId,
          isActive: true,
          lastUsedAt: new Date(),
        },
      });
  }

  //deactivate token by id
  async deactivateTokenByid(pushTokenId: string) {
    await this.db
      .update(pushTokens)
      .set({ isActive: false })
      .where(eq(pushTokens.id, pushTokenId));
  }

  //deactivate member tokens
  async deactivateMemberToken(
    memberId: string,
    token: string,
    deviceId: string,
  ) {
    await this.db
      .update(pushTokens)
      .set({ isActive: false })
      .where(
        and(
          eq(pushTokens.memberId, memberId),
          eq(pushTokens.token, token),
          eq(pushTokens.deviceId, deviceId),
        ),
      );
  }

  /**
   * Enqueues an idempotent background job to fan out push notifications.
   * Must ONLY be called after `canTargetRoles` passes and the memo is persisted.
   */

  async enqueueMemoNotification(payload: DispatchMemoJobData) {
    if (!payload.targetRoles.length) return;

    await this.notificationsQueue.add(
      NOTIFICATION_JOBS.DISPATCH_MEMO,
      payload,
      {
        jobId: `memo-dispatch-${payload.memoId}`, // Prevents duplicate jobs for the same memo
      },
    );
  }
}
