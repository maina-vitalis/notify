CREATE TABLE "memo_saves" (
	"memo_id" uuid,
	"member_id" uuid,
	"saved_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "memo_saves_pkey" PRIMARY KEY("memo_id","member_id")
);
--> statement-breakpoint
CREATE INDEX "memo_saves_member_saved_idx" ON "memo_saves" ("member_id","saved_at");--> statement-breakpoint
ALTER TABLE "memo_saves" ADD CONSTRAINT "memo_saves_memo_id_memos_id_fkey" FOREIGN KEY ("memo_id") REFERENCES "memos"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "memo_saves" ADD CONSTRAINT "memo_saves_member_id_members_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE CASCADE;