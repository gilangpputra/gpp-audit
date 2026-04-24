CREATE TABLE IF NOT EXISTS "pesantren_config" (
	"id" text PRIMARY KEY NOT NULL,
	"pesantren_id" text NOT NULL,
	"logo_url" text,
	"primary_color" text DEFAULT '#2563EB' NOT NULL,
	"secondary_color" text DEFAULT '#7C3AED' NOT NULL,
	"accent_color" text DEFAULT '#F59E0B' NOT NULL,
	"nama_tampilan" text NOT NULL,
	"tagline" text,
	"active_modules" jsonb DEFAULT '["ppsb","finance","akademik","boarding","commerce","hr","aset","kds"]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "pesantren_registry" (
	"id" text PRIMARY KEY NOT NULL,
	"nama" text NOT NULL,
	"kode" text NOT NULL,
	"schema_name" text NOT NULL,
	"domain" text,
	"plan_type" text DEFAULT 'TRIAL' NOT NULL,
	"status" text DEFAULT 'TRIAL' NOT NULL,
	"trial_ends_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "pesantren_registry_kode_unique" UNIQUE("kode"),
	CONSTRAINT "pesantren_registry_schema_name_unique" UNIQUE("schema_name")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "platform_admin" (
	"id" text PRIMARY KEY NOT NULL,
	"nama" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "platform_admin_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "user_email_index" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"pesantren_id" text NOT NULL,
	"pesantren_kode" text NOT NULL,
	"schema_name" text NOT NULL,
	"user_type" text NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "pesantren_config" ADD CONSTRAINT "pesantren_config_pesantren_id_pesantren_registry_id_fk" FOREIGN KEY ("pesantren_id") REFERENCES "public"."pesantren_registry"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "user_email_index" ADD CONSTRAINT "user_email_index_pesantren_id_pesantren_registry_id_fk" FOREIGN KEY ("pesantren_id") REFERENCES "public"."pesantren_registry"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
