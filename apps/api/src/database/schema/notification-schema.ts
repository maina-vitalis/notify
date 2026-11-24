import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { institution } from './institution-schema.js';
import { member } from './member-schema.js';
import { memo } from './memo-schema.js';

export const pushTokens = pgTable(
  'push_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    institutionId: uuid('institution_id')
      .notNull()
      .references(() => institution.id, { onDelete: 'cascade' }),

    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id),

    deviceId: text('device_id').notNull(),
    token: text('token').notNull().unique(),
    platform: text('platform').notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    lastUsedAt: timestamp('last_used_at').defaultNow().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('push_tokens_member_token_idx').on(
      table.memberId,
      table.deviceId,
    ),
    index('push_tokens_institution_active_idx').on(
      table.institutionId,
      table.isActive,
    ),
  ],
);

export const notificationDeliveries = pgTable(
  'notification_deliveries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    institutionId: uuid('institution_id')
      .notNull()
      .references(() => institution.id, { onDelete: 'cascade' }),
    memoId: uuid('memo_id')
      .notNull()
      .references(() => memo.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    pushTokenId: uuid('push_token_id')
      .notNull()
      .references(() => pushTokens.id, { onDelete: 'cascade' }),
    expoTicketId: text('expo_ticket_id'),
    status: text('status').notNull(), // 'sent' | 'delivered' | 'failed'
    errorMessage: text('error_message'),
    receiptCheckedAt: timestamp('receipt_checked_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('notif_delivery_memo_member_idx').on(
      table.memoId,
      table.memberId,
    ),
    index('notif_delivery_ticket_idx').on(table.expoTicketId),
  ],
);

export type PushTokens = typeof pushTokens.$inferSelect;
export type NewPushToken = typeof pushTokens.$inferInsert;

export type NotificationDeliveries = typeof notificationDeliveries.$inferSelect;
export type NewNotificationDeliveries =
  typeof notificationDeliveries.$inferInsert;
