CREATE TYPE "public"."admin_role" AS ENUM('super_admin', 'editor', 'attendant');--> statement-breakpoint
CREATE TYPE "public"."blog_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."booking_status" AS ENUM('new', 'called', 'proposal_sent', 'deposit_paid', 'confirmed', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."experience_category" AS ENUM('photo', 'video', 'keepsake');--> statement-breakpoint
CREATE TYPE "public"."inquiry_status" AS ENUM('unread', 'replied', 'archived');--> statement-breakpoint
CREATE TYPE "public"."media_type" AS ENUM('image', 'video');--> statement-breakpoint
CREATE TYPE "public"."service_state" AS ENUM('NJ', 'NY', 'CT');--> statement-breakpoint
CREATE TABLE "addons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"price_cents" integer,
	"price_display" text NOT NULL,
	"description" text NOT NULL,
	"icon_name" text,
	"image_url" text,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "addons_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"full_name" text,
	"role" "admin_role" DEFAULT 'editor' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"actor_email" text,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"diff_summary" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "backdrops" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"category_label" text NOT NULL,
	"image_url" text NOT NULL,
	"description" text,
	"dimensions" text,
	"ceiling_req" text,
	"popular_for" text,
	"recommended_experience_id" uuid,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blog_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"category" text NOT NULL,
	"read_time" text NOT NULL,
	"published_at_label" text,
	"published_at" timestamp with time zone,
	"author_name" text NOT NULL,
	"author_role" text NOT NULL,
	"author_avatar_url" text,
	"cover_image_url" text NOT NULL,
	"content_paragraphs" jsonb,
	"tags" text[],
	"seo_title" text,
	"seo_description" text,
	"status" "blog_status" DEFAULT 'published' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "booking_reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"event_date" date NOT NULL,
	"venue" text,
	"experience_interest" text DEFAULT 'discuss-on-call',
	"call_preference" text DEFAULT 'afternoon',
	"notes" text,
	"status" "booking_status" DEFAULT 'new' NOT NULL,
	"deposit_amount" integer DEFAULT 100 NOT NULL,
	"honeybook_project_url" text,
	"internal_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "client_galleries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"access_code" text NOT NULL,
	"client_email" text NOT NULL,
	"event_title" text NOT NULL,
	"event_date" date,
	"venue_label" text,
	"experience_mode" text,
	"payment_status" text DEFAULT '$100 Deposit Paid' NOT NULL,
	"invoice_number" text,
	"zip_download_url" text,
	"allow_public_download" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "client_galleries_access_code_unique" UNIQUE("access_code")
);
--> statement-breakpoint
CREATE TABLE "client_gallery_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gallery_id" uuid NOT NULL,
	"media_asset_id" uuid,
	"media_url" text NOT NULL,
	"thumbnail_url" text,
	"media_type" "media_type" DEFAULT 'image' NOT NULL,
	"title" text,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"event_type" text,
	"event_date" text,
	"venue" text,
	"message" text NOT NULL,
	"status" "inquiry_status" DEFAULT 'unread' NOT NULL,
	"admin_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experiences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"short_name" text,
	"tagline" text NOT NULL,
	"category" "experience_category" NOT NULL,
	"badge" text,
	"price_starting" integer DEFAULT 550 NOT NULL,
	"hero_image_id" uuid,
	"hero_video_id" uuid,
	"hero_image_url" text NOT NULL,
	"hero_video_url" text,
	"gallery_images" text[],
	"description" text NOT NULL,
	"long_description" text NOT NULL,
	"features" text[],
	"tech_specs" jsonb,
	"ideal_for" text[],
	"included_addons" text[],
	"popular_addons" text[],
	"is_featured" boolean DEFAULT true NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "experiences_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" text NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"page_scopes" text[] DEFAULT '{"home","faq"}',
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery_captures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"category" text NOT NULL,
	"category_label" text NOT NULL,
	"location" text NOT NULL,
	"quote" text,
	"image_url" text NOT NULL,
	"video_url" text,
	"media_asset_id" uuid,
	"aspect_class" text DEFAULT 'aspect-[3/4]' NOT NULL,
	"format_tag" text,
	"badge" text,
	"show_in_home_featured" boolean DEFAULT false NOT NULL,
	"show_in_360_grid" boolean DEFAULT false NOT NULL,
	"is_gallery_spotlight" boolean DEFAULT false NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hero_video_clips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"badge_title" text NOT NULL,
	"video_asset_id" uuid,
	"poster_asset_id" uuid,
	"video_url" text NOT NULL,
	"poster_url" text,
	"duration_ms" integer DEFAULT 6500 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hourly_rates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"hours" integer NOT NULL,
	"price" integer NOT NULL,
	"note" text NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"alt_text" text,
	"storage_key" text,
	"file_type" "media_type" NOT NULL,
	"mime_type" text,
	"file_size_bytes" bigint,
	"original_url" text NOT NULL,
	"optimized_url" text,
	"thumbnail_url" text,
	"width" integer,
	"height" integer,
	"duration_sec" integer,
	"folder" text DEFAULT 'general' NOT NULL,
	"tags" text[],
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "occasion_experiences" (
	"occasion_id" uuid NOT NULL,
	"experience_id" uuid NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "occasion_experiences_occasion_id_experience_id_pk" PRIMARY KEY("occasion_id","experience_id")
);
--> statement-breakpoint
CREATE TABLE "occasions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"headline" text NOT NULL,
	"subtitle" text NOT NULL,
	"badge" text,
	"hero_image_url" text NOT NULL,
	"hero_video_url" text,
	"why_choose_points" jsonb,
	"gallery_images" text[],
	"features" text[],
	"packages_starting" integer DEFAULT 550 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "occasions_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "page_sections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_key" text NOT NULL,
	"section_key" text NOT NULL,
	"title" text,
	"subtitle" text,
	"badge_text" text,
	"body_markdown" text,
	"cta_primary_label" text,
	"cta_primary_href" text,
	"cta_secondary_label" text,
	"cta_secondary_href" text,
	"metadata_json" jsonb,
	"is_visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "partner_brands" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"logo_url" text,
	"website_url" text,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pricing_packages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"badge" text,
	"is_popular" boolean DEFAULT false NOT NULL,
	"price" integer NOT NULL,
	"deposit" integer DEFAULT 100 NOT NULL,
	"duration_label" text NOT NULL,
	"subtitle" text NOT NULL,
	"experience_choice" text NOT NULL,
	"features" text[],
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "pricing_packages_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "service_areas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"state" "service_state" NOT NULL,
	"badge" text,
	"description" text NOT NULL,
	"popular_venues" text[],
	"travel_fee_label" text NOT NULL,
	"base_mileage_rate_cents" integer,
	"free_radius_miles" integer DEFAULT 25,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "service_areas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
	"business_name" text DEFAULT 'Click Click Booths' NOT NULL,
	"tagline" text NOT NULL,
	"description" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"address" text NOT NULL,
	"hours" text NOT NULL,
	"logo_light_url" text DEFAULT '/Logo_2.png',
	"logo_dark_url" text DEFAULT '/Logo_dark.png',
	"favicon_url" text DEFAULT '/favicon.ico',
	"client_portal_url" text DEFAULT '/client-portal',
	"client_portal_label" text DEFAULT 'Client Portal',
	"default_deposit_amount" integer DEFAULT 100 NOT NULL,
	"gallery_turnaround_text" text DEFAULT '72 Hours Guaranteed' NOT NULL,
	"insurance_coverage_text" text DEFAULT '$2,000,000 Commercial General Liability COI' NOT NULL,
	"google_reviews_url" text,
	"socials" jsonb,
	"theme_tokens" jsonb,
	"nav_links" jsonb,
	"footer_columns" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reviewer_name" text NOT NULL,
	"initials" text NOT NULL,
	"role_or_occasion" text NOT NULL,
	"location" text NOT NULL,
	"rating" integer DEFAULT 5 NOT NULL,
	"quote" text NOT NULL,
	"experience_used" text NOT NULL,
	"source" text DEFAULT 'Google & Client Review' NOT NULL,
	"avatar_url" text,
	"event_date_label" text DEFAULT 'Verified Event' NOT NULL,
	"is_featured_home" boolean DEFAULT true NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tunnel_slides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"media_asset_id" uuid,
	"image_url" text NOT NULL,
	"caption" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_admin_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "backdrops" ADD CONSTRAINT "backdrops_recommended_experience_id_experiences_id_fk" FOREIGN KEY ("recommended_experience_id") REFERENCES "public"."experiences"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_gallery_items" ADD CONSTRAINT "client_gallery_items_gallery_id_client_galleries_id_fk" FOREIGN KEY ("gallery_id") REFERENCES "public"."client_galleries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_gallery_items" ADD CONSTRAINT "client_gallery_items_media_asset_id_media_assets_id_fk" FOREIGN KEY ("media_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_hero_image_id_media_assets_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_hero_video_id_media_assets_id_fk" FOREIGN KEY ("hero_video_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gallery_captures" ADD CONSTRAINT "gallery_captures_media_asset_id_media_assets_id_fk" FOREIGN KEY ("media_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hero_video_clips" ADD CONSTRAINT "hero_video_clips_video_asset_id_media_assets_id_fk" FOREIGN KEY ("video_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hero_video_clips" ADD CONSTRAINT "hero_video_clips_poster_asset_id_media_assets_id_fk" FOREIGN KEY ("poster_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "occasion_experiences" ADD CONSTRAINT "occasion_experiences_occasion_id_occasions_id_fk" FOREIGN KEY ("occasion_id") REFERENCES "public"."occasions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "occasion_experiences" ADD CONSTRAINT "occasion_experiences_experience_id_experiences_id_fk" FOREIGN KEY ("experience_id") REFERENCES "public"."experiences"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tunnel_slides" ADD CONSTRAINT "tunnel_slides_media_asset_id_media_assets_id_fk" FOREIGN KEY ("media_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "page_sections_page_section_idx" ON "page_sections" USING btree ("page_key","section_key");