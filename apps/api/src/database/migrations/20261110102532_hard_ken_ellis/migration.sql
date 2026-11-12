CREATE TYPE "public"."invitation_status" AS ENUM('pending', 'accepted', 'revoked', 'expired');--> statement-breakpoint
ALTER TYPE "public"."institution_status" ADD VALUE 'suspended' BEFORE 'closed';--> statement-breakpoint
ALTER TABLE "organization" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "organization" CASCADE;--> statement-breakpoint
ALTER TABLE "institution_domain" RENAME TO "institution_domains";--> statement-breakpoint
ALTER TABLE "institution" RENAME TO "institutions";--> statement-breakpoint
ALTER TABLE "invitation" RENAME COLUMN "organization_id" TO "institution_id";--> statement-breakpoint
ALTER TABLE "member" RENAME COLUMN "organization_id" TO "institution_id";--> statement-breakpoint
ALTER TABLE "institutions" DROP CONSTRAINT "institution_organization_id_unique";--> statement-breakpoint
ALTER TABLE "institution_domains" DROP CONSTRAINT "institution_domain_domain_unique";--> statement-breakpoint
ALTER TABLE "invitation" DROP CONSTRAINT "invitation_organization_id_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "member" DROP CONSTRAINT "member_organization_id_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "institutions" DROP CONSTRAINT "institution_organization_id_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "institution_domains" DROP CONSTRAINT "institution_domain_institution_id_institution_id_fk";
--> statement-breakpoint
DROP INDEX "invitation_organizationId_idx";--> statement-breakpoint
DROP INDEX "member_organizationId_idx";--> statement-breakpoint
ALTER TABLE "invitation" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "invitation" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "invitation" ALTER COLUMN "role" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "invitation" ALTER COLUMN "status" SET DEFAULT 'pending'::"public"."invitation_status";--> statement-breakpoint
ALTER TABLE "invitation" ALTER COLUMN "status" SET DATA TYPE "public"."invitation_status" USING "status"::"public"."invitation_status";--> statement-breakpoint
ALTER TABLE "member" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "member" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "invitation" ADD COLUMN "token" text NOT NULL;--> statement-breakpoint
ALTER TABLE "institutions" ADD COLUMN "slug" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "institutions" ADD COLUMN "code" varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE "institutions" ADD COLUMN "logo" text;--> statement-breakpoint
ALTER TABLE "institutions" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "institution_domains" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "institution_domains" ADD CONSTRAINT "institution_domains_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "invitation_instId_idx" ON "invitation" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "member_instId_idx" ON "member" USING btree ("institution_id");--> statement-breakpoint
CREATE UNIQUE INDEX "members_institution_user_idx" ON "member" USING btree ("institution_id","user_id");--> statement-breakpoint
ALTER TABLE "institutions" DROP COLUMN "organization_id";--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_token_unique" UNIQUE("token");--> statement-breakpoint
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_slug_unique" UNIQUE("slug");--> statement-breakpoint
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_code_unique" UNIQUE("code");--> statement-breakpoint
ALTER TABLE "institution_domains" ADD CONSTRAINT "institution_domains_domain_unique" UNIQUE("domain");