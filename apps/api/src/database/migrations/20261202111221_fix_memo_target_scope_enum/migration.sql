ALTER TYPE "memo_target_scopr" RENAME TO "memo_target_scope";--> statement-breakpoint
ALTER TABLE "memos" ALTER COLUMN "target_scope" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "memos" ALTER COLUMN "target_scope" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "memo_target_scope";--> statement-breakpoint
CREATE TYPE "memo_target_scope" AS ENUM('all', 'role', 'department', 'intersection');--> statement-breakpoint
ALTER TABLE "memos" ALTER COLUMN "target_scope" SET DATA TYPE "memo_target_scope" USING "target_scope"::"memo_target_scope";--> statement-breakpoint
ALTER TABLE "memos" ALTER COLUMN "target_scope" SET DEFAULT 'all'::"memo_target_scope";