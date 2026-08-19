CREATE TABLE "snippets" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"language" text DEFAULT 'plaintext' NOT NULL,
	"content" text NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone
);
