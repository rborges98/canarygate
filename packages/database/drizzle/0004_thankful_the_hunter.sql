ALTER TABLE "projects" ADD COLUMN "public_key" text;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_public_key_unique" UNIQUE("public_key");