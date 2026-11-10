CREATE TYPE "public"."memoPriority" AS ENUM('low', 'standard', 'urgent');--> statement-breakpoint
CREATE TYPE "public"."memoStatus" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."memo_target_scopr" AS ENUM('all', 'role', 'deparment', 'intersection');--> statement-breakpoint
CREATE TABLE "department" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"institution_id" text NOT NULL,
	"name" varchar(150) NOT NULL,
	"code" varchar(20) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "member_departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"member_id" text NOT NULL,
	"department_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "memos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" text NOT NULL,
	"title" varchar(255) NOT NULL,
	"content" text NOT NULL,
	"priority" "memoPriority" DEFAULT 'standard' NOT NULL,
	"status" "memoStatus" DEFAULT 'draft' NOT NULL,
	"author_id" text NOT NULL,
	"sender_role_snapshot" varchar(255) NOT NULL,
	"target_scope" "memo_target_scopr" DEFAULT 'all' NOT NULL,
	"target_role" text[] DEFAULT '{}' NOT NULL,
	"target_department_ids" uuid[] DEFAULT '{}' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "department" ADD CONSTRAINT "department_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member_departments" ADD CONSTRAINT "member_departments_member_id_member_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."member"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member_departments" ADD CONSTRAINT "member_departments_department_id_department_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."department"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memos" ADD CONSTRAINT "memos_organization_id_institutions_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memos" ADD CONSTRAINT "memos_author_id_user_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dept_org_idx" ON "department" USING btree ("institution_id");--> statement-breakpoint
CREATE UNIQUE INDEX "dept_org_code_uniq" ON "department" USING btree ("institution_id","code");--> statement-breakpoint
CREATE INDEX "mem_dept_member_idx" ON "member_departments" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "mem_dept_dept_idx" ON "member_departments" USING btree ("department_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mem_dept_uniq" ON "member_departments" USING btree ("department_id","member_id");--> statement-breakpoint
CREATE INDEX "memo_inst_idx" ON "memos" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "memo_status_idx" ON "memos" USING btree ("status");--> statement-breakpoint
CREATE INDEX "memo_created_at_idx" ON "memos" USING btree ("created_at");