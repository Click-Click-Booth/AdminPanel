import { z } from "zod";

const safeUrlOrPath = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v),
    "Must be an http(s) URL or relative path starting with /"
  );

export const bookingUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z
    .enum([
      "new",
      "called",
      "proposal_sent",
      "deposit_paid",
      "confirmed",
      "completed",
      "cancelled",
    ])
    .optional(),
  honeybookProjectUrl: safeUrlOrPath.max(500).nullable().optional(),
  internalNotes: z.string().trim().max(3000).nullable().optional(),
});

export const inquiryUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["unread", "replied", "archived"]).optional(),
  adminNotes: z.string().trim().max(3000).nullable().optional(),
});

export const clientGalleryCreateSchema = z.object({
  clientEmail: z.string().trim().email("Valid client email required").max(160),
  eventTitle: z.string().trim().min(2, "Event title required").max(200),
  eventDate: z.string().trim().optional().nullable(),
  venueLabel: z.string().trim().max(200).optional().nullable(),
  experienceMode: z.string().trim().max(120).optional().nullable(),
  paymentStatus: z.string().trim().max(80).optional().default("$100 Deposit Paid"),
  invoiceNumber: z.string().trim().max(80).optional().nullable(),
  zipDownloadUrl: safeUrlOrPath.max(600).optional().nullable(),
  allowPublicDownload: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  items: z
    .array(
      z.object({
        mediaUrl: safeUrlOrPath.refine((v) => v.length > 0, "Media URL required"),
        thumbnailUrl: safeUrlOrPath.optional().nullable(),
        mediaType: z.enum(["image", "video"]).optional().default("image"),
        title: z.string().trim().max(200).optional().nullable(),
      })
    )
    .optional()
    .default([]),
});

export const clientGalleryUpdateSchema = z.object({
  id: z.string().uuid(),
  eventTitle: z.string().trim().min(2).max(200).optional(),
  eventDate: z.string().trim().nullable().optional(),
  venueLabel: z.string().trim().max(200).nullable().optional(),
  experienceMode: z.string().trim().max(120).nullable().optional(),
  paymentStatus: z.string().trim().max(80).optional(),
  invoiceNumber: z.string().trim().max(80).nullable().optional(),
  zipDownloadUrl: safeUrlOrPath.max(600).nullable().optional(),
  allowPublicDownload: z.boolean().optional(),
  isActive: z.boolean().optional(),
  addItems: z
    .array(
      z.object({
        mediaUrl: safeUrlOrPath.refine((v) => v.length > 0, "Media URL required"),
        thumbnailUrl: safeUrlOrPath.optional().nullable(),
        mediaType: z.enum(["image", "video"]).optional().default("image"),
        title: z.string().trim().max(200).optional().nullable(),
      })
    )
    .optional(),
  removeItemIds: z.array(z.string().uuid()).optional(),
});

export const adminTeamCreateSchema = z.object({
  email: z.string().trim().email("Valid team email required").max(160),
  fullName: z.string().trim().max(120).optional().nullable(),
  role: z.enum(["super_admin", "editor", "attendant"]).default("editor"),
});

export const adminTeamUpdateSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["super_admin", "editor", "attendant"]).optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().trim().max(120).nullable().optional(),
});

export const mediaPresignSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(3).max(120),
  folder: z
    .enum([
      "tunnel",
      "weddings",
      "corporate",
      "social",
      "glam",
      "360",
      "keychain",
      "blog",
      "client-portals",
      "general",
    ])
    .optional()
    .default("general"),
});

export const mediaCreateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  altText: z.string().trim().max(300).optional().nullable(),
  storageKey: z.string().trim().max(500).optional().nullable(),
  fileType: z.enum(["image", "video"]),
  mimeType: z.string().trim().max(120).optional().nullable(),
  fileSizeBytes: z.number().int().nonnegative().optional().nullable(),
  originalUrl: safeUrlOrPath.max(1000).refine((v) => v.length > 0, "Media URL required"),
  optimizedUrl: safeUrlOrPath.max(1000).optional().nullable(),
  thumbnailUrl: safeUrlOrPath.max(1000).optional().nullable(),
  folder: z.string().trim().max(80).optional().default("general"),
  tags: z.array(z.string().trim().max(60)).optional().default([]),
});

export const siteSettingsUpdateSchema = z.object({
  businessName: z.string().trim().min(1).max(160),
  tagline: z.string().trim().min(1).max(300),
  description: z.string().trim().min(1).max(1000),
  phone: z.string().trim().min(5).max(50),
  email: z.string().trim().email().max(160),
  address: z.string().trim().min(3).max(300),
  hours: z.string().trim().min(3).max(160),
  clientPortalUrl: safeUrlOrPath.max(500).optional().default("/client-portal"),
  clientPortalLabel: z.string().trim().max(80).optional().default("Client Portal"),
  defaultDepositAmount: z.number().int().min(0).max(50000),
  galleryTurnaroundText: z.string().trim().max(120),
  insuranceCoverageText: z.string().trim().max(200),
  googleReviewsUrl: safeUrlOrPath.max(500).optional().nullable(),
  tunnelEnabled: z.boolean().optional(),
  tunnelDurationMs: z.number().int().min(500).max(10000).optional(),
});
