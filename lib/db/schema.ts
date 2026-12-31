import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  date,
  jsonb,
  primaryKey,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const adminRoleEnum = pgEnum("admin_role", [
  "super_admin",
  "editor",
  "attendant",
]);

export const mediaTypeEnum = pgEnum("media_type", ["image", "video"]);

export const experienceCategoryEnum = pgEnum("experience_category", [
  "photo",
  "video",
  "keepsake",
]);

export const blogStatusEnum = pgEnum("blog_status", [
  "draft",
  "published",
  "archived",
]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "new",
  "called",
  "proposal_sent",
  "deposit_paid",
  "confirmed",
  "completed",
  "cancelled",
]);

export const inquiryStatusEnum = pgEnum("inquiry_status", [
  "unread",
  "replied",
  "archived",
]);

export const serviceStateEnum = pgEnum("service_state", ["NJ", "NY", "CT"]);

// Row-level security is on for every table and there are deliberately no policies:
// Supabase's public API (the publishable key that browsers can see) gets nothing.
// Both apps read and write through DATABASE_URL, whose role owns the tables.
export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  fullName: text("full_name"),
  role: adminRoleEnum("role").notNull().default("editor"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: uuid("actor_id").references(() => adminUsers.id, {
    onDelete: "set null",
  }),
  actorEmail: text("actor_email"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  diffSummary: jsonb("diff_summary"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey().default("default"),
  businessName: text("business_name").notNull().default("Click Click Booths"),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  hours: text("hours").notNull(),
  logoLightUrl: text("logo_light_url").default("/Logo_2.png"),
  logoDarkUrl: text("logo_dark_url").default("/Logo_dark.png"),
  faviconUrl: text("favicon_url").default("/favicon.ico"),
  clientPortalUrl: text("client_portal_url").default("/client-portal"),
  clientPortalLabel: text("client_portal_label").default("Client Portal"),
  defaultDepositAmount: integer("default_deposit_amount").notNull().default(100),
  galleryTurnaroundText: text("gallery_turnaround_text")
    .notNull()
    .default("72 Hours Guaranteed"),
  insuranceCoverageText: text("insurance_coverage_text")
    .notNull()
    .default("$2,000,000 Commercial General Liability COI"),
  googleReviewsUrl: text("google_reviews_url"),
  socials: jsonb("socials").$type<{
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    googleReviewsUrl?: string;
  }>(),
  themeTokens: jsonb("theme_tokens").$type<{
    primaryPink: string;
    accentHover: string;
    backgroundLight: string;
  }>(),
  navLinks: jsonb("nav_links"),
  footerColumns: jsonb("footer_columns"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const pageSections = pgTable(
  "page_sections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    pageKey: text("page_key").notNull(),
    sectionKey: text("section_key").notNull(),
    title: text("title"),
    subtitle: text("subtitle"),
    badgeText: text("badge_text"),
    bodyMarkdown: text("body_markdown"),
    ctaPrimaryLabel: text("cta_primary_label"),
    ctaPrimaryHref: text("cta_primary_href"),
    ctaSecondaryLabel: text("cta_secondary_label"),
    ctaSecondaryHref: text("cta_secondary_href"),
    metadataJson: jsonb("metadata_json"),
    isVisible: boolean("is_visible").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    pageSectionUniqueIdx: uniqueIndex("page_sections_page_section_idx").on(
      table.pageKey,
      table.sectionKey
    ),
  })
).enableRLS();

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  altText: text("alt_text"),
  storageKey: text("storage_key"),
  fileType: mediaTypeEnum("file_type").notNull(),
  mimeType: text("mime_type"),
  fileSizeBytes: bigint("file_size_bytes", { mode: "number" }),
  originalUrl: text("original_url").notNull(),
  optimizedUrl: text("optimized_url"),
  thumbnailUrl: text("thumbnail_url"),
  width: integer("width"),
  height: integer("height"),
  durationSec: integer("duration_sec"),
  folder: text("folder").notNull().default("general"),
  tags: text("tags").array(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const heroVideoClips = pgTable("hero_video_clips", {
  id: uuid("id").defaultRandom().primaryKey(),
  badgeTitle: text("badge_title").notNull(),
  videoAssetId: uuid("video_asset_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  posterAssetId: uuid("poster_asset_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  videoUrl: text("video_url").notNull(),
  posterUrl: text("poster_url"),
  durationMs: integer("duration_ms").notNull().default(6500),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const tunnelSlides = pgTable("tunnel_slides", {
  id: uuid("id").defaultRandom().primaryKey(),
  mediaAssetId: uuid("media_asset_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  imageUrl: text("image_url").notNull(),
  caption: text("caption"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const experiences = pgTable("experiences", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortName: text("short_name"),
  tagline: text("tagline").notNull(),
  category: experienceCategoryEnum("category").notNull(),
  badge: text("badge"),
  priceStarting: integer("price_starting").notNull().default(550),
  heroImageId: uuid("hero_image_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  heroVideoId: uuid("hero_video_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  heroImageUrl: text("hero_image_url").notNull(),
  heroVideoUrl: text("hero_video_url"),
  galleryImages: text("gallery_images").array(),
  description: text("description").notNull(),
  longDescription: text("long_description").notNull(),
  features: text("features").array(),
  techSpecs: jsonb("tech_specs").$type<{ label: string; value: string }[]>(),
  idealFor: text("ideal_for").array(),
  includedAddons: text("included_addons").array(),
  popularAddons: text("popular_addons").array(),
  isFeatured: boolean("is_featured").notNull().default(true),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const addons = pgTable("addons", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  priceCents: integer("price_cents"),
  priceDisplay: text("price_display").notNull(),
  description: text("description").notNull(),
  iconName: text("icon_name"),
  imageUrl: text("image_url"),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const occasions = pgTable("occasions", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  headline: text("headline").notNull(),
  subtitle: text("subtitle").notNull(),
  badge: text("badge"),
  heroImageUrl: text("hero_image_url").notNull(),
  heroVideoUrl: text("hero_video_url"),
  whyChoosePoints:
    jsonb("why_choose_points").$type<{ title: string; desc: string; icon: string }[]>(),
  galleryImages: text("gallery_images").array(),
  features: text("features").array(),
  packagesStarting: integer("packages_starting").notNull().default(550),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const occasionExperiences = pgTable(
  "occasion_experiences",
  {
    occasionId: uuid("occasion_id")
      .notNull()
      .references(() => occasions.id, { onDelete: "cascade" }),
    experienceId: uuid("experience_id")
      .notNull()
      .references(() => experiences.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.occasionId, table.experienceId] }),
  })
).enableRLS();

export const backdrops = pgTable("backdrops", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  categoryLabel: text("category_label").notNull(),
  imageUrl: text("image_url").notNull(),
  description: text("description"),
  dimensions: text("dimensions"),
  ceilingReq: text("ceiling_req"),
  popularFor: text("popular_for"),
  recommendedExperienceId: uuid("recommended_experience_id").references(
    () => experiences.id,
    { onDelete: "set null" }
  ),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const pricingPackages = pgTable("pricing_packages", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  badge: text("badge"),
  isPopular: boolean("is_popular").notNull().default(false),
  price: integer("price").notNull(),
  deposit: integer("deposit").notNull().default(100),
  durationLabel: text("duration_label").notNull(),
  subtitle: text("subtitle").notNull(),
  experienceChoice: text("experience_choice").notNull(),
  features: text("features").array(),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const hourlyRates = pgTable("hourly_rates", {
  id: uuid("id").defaultRandom().primaryKey(),
  hours: integer("hours").notNull(),
  price: integer("price").notNull(),
  note: text("note").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const galleryCaptures = pgTable("gallery_captures", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  categoryLabel: text("category_label").notNull(),
  location: text("location").notNull(),
  quote: text("quote"),
  imageUrl: text("image_url").notNull(),
  videoUrl: text("video_url"),
  mediaAssetId: uuid("media_asset_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  aspectClass: text("aspect_class").notNull().default("aspect-[3/4]"),
  formatTag: text("format_tag"),
  badge: text("badge"),
  showInHomeFeatured: boolean("show_in_home_featured").notNull().default(false),
  showIn360Grid: boolean("show_in_360_grid").notNull().default(false),
  isGallerySpotlight: boolean("is_gallery_spotlight").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const serviceAreas = pgTable("service_areas", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  state: serviceStateEnum("state").notNull(),
  badge: text("badge"),
  description: text("description").notNull(),
  popularVenues: text("popular_venues").array(),
  travelFeeLabel: text("travel_fee_label").notNull(),
  baseMileageRateCents: integer("base_mileage_rate_cents"),
  freeRadiusMiles: integer("free_radius_miles").default(25),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const partnerBrands = pgTable("partner_brands", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const testimonials = pgTable("testimonials", {
  id: uuid("id").defaultRandom().primaryKey(),
  reviewerName: text("reviewer_name").notNull(),
  initials: text("initials").notNull(),
  roleOrOccasion: text("role_or_occasion").notNull(),
  location: text("location").notNull(),
  rating: integer("rating").notNull().default(5),
  quote: text("quote").notNull(),
  experienceUsed: text("experience_used").notNull(),
  source: text("source").notNull().default("Google & Client Review"),
  avatarUrl: text("avatar_url"),
  eventDateLabel: text("event_date_label").notNull().default("Verified Event"),
  isFeaturedHome: boolean("is_featured_home").notNull().default(true),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const faqs = pgTable("faqs", {
  id: uuid("id").defaultRandom().primaryKey(),
  category: text("category").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  pageScopes: text("page_scopes").array().default(["home", "faq"]),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();

export const blogPosts = pgTable("blog_posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  category: text("category").notNull(),
  readTime: text("read_time").notNull(),
  publishedAtLabel: text("published_at_label"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  authorAvatarUrl: text("author_avatar_url"),
  coverImageUrl: text("cover_image_url").notNull(),
  contentParagraphs: jsonb("content_paragraphs").$type<string[]>(),
  tags: text("tags").array(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  status: blogStatusEnum("status").notNull().default("published"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const bookingReservations = pgTable("booking_reservations", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  eventDate: date("event_date").notNull(),
  venue: text("venue"),
  experienceInterest: text("experience_interest").default("discuss-on-call"),
  callPreference: text("call_preference").default("afternoon"),
  notes: text("notes"),
  status: bookingStatusEnum("status").notNull().default("new"),
  depositAmount: integer("deposit_amount").notNull().default(100),
  honeybookProjectUrl: text("honeybook_project_url"),
  internalNotes: text("internal_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const contactInquiries = pgTable("contact_inquiries", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  eventType: text("event_type"),
  eventDate: text("event_date"),
  venue: text("venue"),
  message: text("message").notNull(),
  status: inquiryStatusEnum("status").notNull().default("unread"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const clientGalleries = pgTable("client_galleries", {
  id: uuid("id").defaultRandom().primaryKey(),
  accessCode: text("access_code").notNull().unique(),
  clientEmail: text("client_email").notNull(),
  eventTitle: text("event_title").notNull(),
  eventDate: date("event_date"),
  venueLabel: text("venue_label"),
  experienceMode: text("experience_mode"),
  paymentStatus: text("payment_status").notNull().default("$100 Deposit Paid"),
  invoiceNumber: text("invoice_number"),
  zipDownloadUrl: text("zip_download_url"),
  allowPublicDownload: boolean("allow_public_download").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const clientGalleryItems = pgTable("client_gallery_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  galleryId: uuid("gallery_id")
    .notNull()
    .references(() => clientGalleries.id, { onDelete: "cascade" }),
  mediaAssetId: uuid("media_asset_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  mediaUrl: text("media_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  mediaType: mediaTypeEnum("media_type").notNull().default("image"),
  title: text("title"),
  sortOrder: integer("sort_order").notNull().default(0),
}).enableRLS();
