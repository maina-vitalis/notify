CREATE TYPE "public"."institution_status" AS ENUM('pending', 'active', 'closed');--> statement-breakpoint
CREATE TYPE "public"."planEnum" AS ENUM('free', 'standard', 'pro', 'custom');--> statement-breakpoint
CREATE TABLE "institution" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" text,
	"name" varchar(255) NOT NULL,
	"plan" "planEnum" DEFAULT 'free' NOT NULL,
	"status" "institution_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "institution_organization_id_unique" UNIQUE("organization_id")
);
--> statement-breakpoint
CREATE TABLE "institution_domain" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"institution_id" uuid NOT NULL,
	"domain" varchar(255) NOT NULL,
	CONSTRAINT "institution_domain_domain_unique" UNIQUE("domain")
);
--> statement-breakpoint
ALTER TABLE "institution" ADD CONSTRAINT "institution_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "institution_domain" ADD CONSTRAINT "institution_domain_institution_id_institution_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institution"("id") ON DELETE cascade ON UPDATE no action;