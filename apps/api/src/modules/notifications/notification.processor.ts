import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import type { Database } from '../../database/relations.js';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NotificationsService } from './notifications.service.js';
import { Job, Queue } from 'bullmq';
import {
  CheckReceiptsJobData,
  DispatchMemoJobData,
  NOTIFICATION_JOBS,
  NOTIFICATIONS_QUEUE,
} from './constants/notification.constants.js';
import {
  member,
  memberDepartments,
  notificationDeliveries,
  pushTokens,
} from '../../database/schema/index.js';
import { and, eq, exists, inArray, isNull, sql } from 'drizzle-orm';

//register it as a proccesor
@Processor(NOTIFICATIONS_QUEUE, {
  concurrency: 2,
  limiter: {
    max: 50, // Max 50 chunk jobs per second (well within Expo's 600 notifications/sec limit)
    duration: 1000,
  },
})
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);
  private readonly expo = new Expo({});

  constructor(
    @InjectDrizzle()
    private readonly db: Database,
    private readonly notificationService: NotificationsService,
    @InjectQueue(NOTIFICATIONS_QUEUE)
    private readonly notificationQueue: Queue,
  ) {
    super();
  }

  async process(
    job: Job<DispatchMemoJobData | CheckReceiptsJobData>,
  ): Promise<void> {
    switch (job.name) {
      case NOTIFICATION_JOBS.DISPATCH_MEMO:
        await this.handleDispatchMemo(job as Job<DispatchMemoJobData>);
        break;
      case NOTIFICATION_JOBS.CHECK_RECEIPTS:
        await this.handleCheckReceipts(job as Job<CheckReceiptsJobData>);
        break;
      default:
        this.logger.warn(`Unknown job name: ${job.name}`);
    }
  }

  private async handleDispatchMemo(job: Job<DispatchMemoJobData>) {
    const { institutionId, memoId, title, senderName, targetRoles, priority } =
      job.data;
    // jobs queued before department targeting existed carry no department ids
    const targetDepartmentIds = job.data.targetDepartmentIds ?? [];

    // 1.Query active tokens scoped to institution and target roles
    // excluding members who were already processed on an earlier retry attempt.

    const recipients = await this.db
      .select({
        pushTokenId: pushTokens.id,
        memberId: pushTokens.memberId,
        token: pushTokens.token,
      })
      .from(pushTokens)
      .innerJoin(member, eq(pushTokens.memberId, member.id))
      .leftJoin(
        notificationDeliveries,
        and(
          eq(notificationDeliveries.memoId, memoId),
          eq(notificationDeliveries.memberId, pushTokens.memberId),
        ),
      )
      .where(
        and(
          eq(pushTokens.institutionId, institutionId),
          eq(member.institutionId, institutionId),
          eq(pushTokens.isActive, true),
          inArray(member.role, targetRoles as any), // update the correct type
          isNull(notificationDeliveries.id),
          priority && priority !== 'urgent'
            ? eq(member.notifyUrgentOnly, false)
            : undefined,
          // exists() rather than a join so members in several target
          // departments are not selected twice
          targetDepartmentIds.length
            ? exists(
                this.db
                  .select({ one: sql`1` })
                  .from(memberDepartments)
                  .where(
                    and(
                      eq(memberDepartments.memberId, member.id),
                      inArray(
                        memberDepartments.departmentId,
                        targetDepartmentIds,
                      ),
                    ),
                  ),
              )
            : undefined,
        ),
      );

    if (!recipients.length) return;
    const validRecipients: typeof recipients = [];
    const messages: ExpoPushMessage[] = [];

    //check if the token is an expo push token before deactiavating it
    for (const recipient of recipients) {
      if (!Expo.isExpoPushToken(recipient.token)) {
        await this.notificationService.deactivateTokenByid(
          recipient.pushTokenId,
        );
        continue;
      }

      validRecipients.push(recipient);
      messages.push({
        to: recipient.token,
        sound: 'default',
        title: `New memo from ${senderName}`,
        body: title,
        data: {
          memoId,
          institutionId,
          url: `/memo/${memoId}`,
        },
        channelId: 'memos-default',
      });
    }

    const chunks = this.expo.chunkPushNotifications(messages);
    const ticketIdsToVerify: string[] = [];

    let cursor = 0;

    for (const chunk of chunks) {
      // If a chunk throws a transient network error, BullMQ retries the job;

      const tickets = await this.expo.sendPushNotificationsAsync(chunk);

      for (let i = 0; i < tickets.length; i++) {
        const ticket = tickets[i];
        const recipient = validRecipients[cursor++];

        if (ticket.status === 'ok') {
          ticketIdsToVerify.push(ticket.id);
        } else if (ticket.details?.error === 'DeviceNotRegistered') {
          await this.notificationService.deactivateTokenByid(
            recipient.pushTokenId,
          );
        }

        //insert the already executed tickets to the notificationDeliveries
        await this.db
          .insert(notificationDeliveries)
          .values({
            institutionId,
            memberId: recipient.memberId,
            memoId,
            expoTicketId: ticket.status === 'ok' ? ticket.id : null,
            status: ticket.status === 'ok' ? 'sent' : 'failed',
            errorMessage: ticket.status === 'error' ? ticket.message : null,
            pushTokenId: recipient.pushTokenId,
          })
          .onConflictDoNothing();
      }
    }

    // 2. Schedule delayed receipt check 15 minutes later (Expo recommended window)
    if (ticketIdsToVerify.length > 0) {
      await this.notificationQueue.add(
        NOTIFICATION_JOBS.CHECK_RECEIPTS,
        {
          memoId,
          ticketIds: ticketIdsToVerify,
        },
        {
          jobId: `memo-receipts-${memoId}-${Date.now()}`,
          delay: 15 * 60 * 1000,
        },
      );
    }
  }

  private async handleCheckReceipts(job: Job<CheckReceiptsJobData>) {
    const { ticketIds } = job.data;
    if (!ticketIds.length) return;

    const receiptIdChunks =
      this.expo.chunkPushNotificationReceiptIds(ticketIds);

    for (const chunk of receiptIdChunks) {
      const receipts = await this.expo.getPushNotificationReceiptsAsync(chunk);

      for (const [ticketId, receipt] of Object.entries(receipts)) {
        if (receipt.status === 'ok') {
          await this.db
            .update(notificationDeliveries)
            .set({
              status: 'delivered',
              receiptCheckedAt: new Date(),
            })
            .where(eq(notificationDeliveries.expoTicketId, ticketId));
        } else if (receipt.status === 'error') {
          //log a warning
          this.logger.warn(
            `Expo delivery receipt error for ticket ${ticketId}: ${receipt.message}`,
          );

          const [delivery] = await this.db
            .update(notificationDeliveries)
            .set({
              status: 'failed',
              errorMessage: receipt.message,
              receiptCheckedAt: new Date(),
            })
            .where(eq(notificationDeliveries.expoTicketId, ticketId))
            .returning({ pushTokenId: notificationDeliveries.pushTokenId });

          // Prune tokens that APNs/FCM rejected after initial ticket acceptance
          if (
            receipt.details?.error === 'DeviceNotRegistered' &&
            delivery?.pushTokenId
          ) {
            await this.notificationService.deactivateTokenByid(
              delivery.pushTokenId,
            );
          }
        }
      }
    }
  }
}
