ALTER INDEX "otp_tokens_email_code" RENAME TO "otp_tokens_code_idx";--> statement-breakpoint
ALTER TABLE "otp_tokens" ADD COLUMN "user_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "otp_tokens" ADD CONSTRAINT "otp_tokens_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");