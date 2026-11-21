DROP INDEX "mem_dept_uniq";--> statement-breakpoint
ALTER TABLE "member_departments" DROP COLUMN "id";--> statement-breakpoint
ALTER TABLE "member_departments" ADD PRIMARY KEY ("department_id","member_id");