CREATE TABLE "memo_reads" (
	"memo_id" uuid,
	"member_id" uuid,
	"read_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "memo_reads_pkey" PRIMARY KEY("memo_id","member_id")
);
--> statement-breakpoint
CREATE INDEX "memo_reads_member_idx" ON "memo_reads" ("member_id");--> statement-breakpoint
ALTER TABLE "memo_reads" ADD CONSTRAINT "memo_reads_memo_id_memos_id_fkey" FOREIGN KEY ("memo_id") REFERENCES "memos"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "memo_reads" ADD CONSTRAINT "memo_reads_member_id_members_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE CASCADE;