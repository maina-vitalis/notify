CREATE TABLE "otp_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" text NOT NULL,
	"code" text NOT NULL,
	"used_at" timestamp with time zone,
	"expire_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "memos" ALTER COLUMN "organization_id" SET DATA TYPE uuid USING "organization_id"::uuid;--> statement-breakpoint
CREATE INDEX "otp_tokens_email_idx" ON "otp_tokens" ("email");--> statement-breakpoint
CREATE INDEX "otp_tokens_email_code" ON "otp_tokens" ("code");