ALTER TABLE "memos" ADD COLUMN "author_id" text NOT NULL;--> statement-breakpoint
CREATE INDEX "otp_tokens_user_id_idx" ON "otp_tokens" ("user_id");--> statement-breakpoint
ALTER TABLE "memos" ADD CONSTRAINT "memos_author_id_users_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "otp_tokens" DROP CONSTRAINT "otp_tokens_user_id_users_id_fkey", ADD CONSTRAINT "otp_tokens_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;