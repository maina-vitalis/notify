ALTER TABLE "push_tokens" ADD COLUMN "device_id" text NOT NULL;--> statement-breakpoint
DROP INDEX "push_tokens_member_token_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "push_tokens_member_token_idx" ON "push_tokens" ("member_id","device_id");