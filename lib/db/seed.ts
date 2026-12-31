import fs from "node:fs";
import path from "node:path";
import { count } from "drizzle-orm";
import { requireDb } from "./index";
import {
  siteSettings,
  pageSections,
  experiences,
  addons,
  occasions,
  occasionExperiences,
  pricingPackages,
  hourlyRates,
  galleryCaptures,
  serviceAreas,
  testimonials,
  faqs,
  blogPosts,
  tunnelSlides,
  clientGalleries,
  clientGalleryItems,
} from "./schema";
import { SITE_CONFIG, NAV_LINKS } from "@/lib/constants";
import { EXPERIENCES, ADD_ONS } from "@/lib/data/experiences";
import { OCCASIONS } from "@/lib/data/occasions";
import { PRICING_TIERS, HOURLY_RATES } from "@/lib/data/pricing";
import { GALLERY_CAPTURES } from "@/lib/data/galleryCaptures";
import { SERVICE_AREAS } from "@/lib/data/service-areas";
import { TESTIMONIALS, GOOGLE_REVIEWS_URL } from "@/lib/data/testimonials";
import { FAQS } from "@/lib/data/faq";
import { BLOG_POSTS } from "@/lib/data/blog";

function loadLocalEnv() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, "");
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

function parsePriceCents(priceLabel: string): number | null {
  const match = priceLabel.match(/\$(\d+(?:\.\d+)?)/);
  if (!match) return null;
  return Math.round(Number(match[1]) * 100);
}

async function seed() {
  loadLocalEnv();
  const db = requireDb();

  console.log("Seeding Click Click Booths database...");

  await db
    .insert(siteSettings)
    .values({
      id: "default",
      businessName: SITE_CONFIG.name,
      tagline: SITE_CONFIG.tagline,
      description: SITE_CONFIG.description,
      phone: SITE_CONFIG.phone,
      email: SITE_CONFIG.email,
      address: SITE_CONFIG.address,
      hours: SITE_CONFIG.hours,
      defaultDepositAmount: SITE_CONFIG.depositAmount,
      galleryTurnaroundText: SITE_CONFIG.galleryTurnaround,
      insuranceCoverageText: SITE_CONFIG.insuranceCoverage,
      googleReviewsUrl: GOOGLE_REVIEWS_URL,
      socials: {
        ...SITE_CONFIG.socials,
        googleReviewsUrl: GOOGLE_REVIEWS_URL,
      },
      themeTokens: {
        primaryPink: "#FF1E82",
        accentHover: "#E0146D",
        backgroundLight: "#FFF5F8",
      },
      navLinks: NAV_LINKS,
    })
    .onConflictDoNothing({ target: siteSettings.id });

  await db
    .insert(pageSections)
    .values([
      {
        pageKey: "home",
        sectionKey: "hero_tunnel",
        title: "3D WebGL Landing Tunnel",
        subtitle: "28-image octagonal opening sequence",
        metadataJson: {
          enabled: true,
          durationMs: 2600,
          ringCount: 10,
          accentColor: "#FF1E82",
        },
        isVisible: true,
        sortOrder: 0,
      },
      {
        pageKey: "home",
        sectionKey: "hero_copy",
        badgeText: "NEW JERSEY & NYC'S PREMIER PHOTO EXPERIENCE",
        title: "Click. Capture. Cherish The Night.",
        subtitle:
          "White-glove photo & video experiences for luxury weddings, high-energy galas, and VIP celebrations across NJ, NYC & the Tri-State area.",
        ctaPrimaryLabel: "BOOK YOUR DATE • $100 LOCKS DATE",
        ctaPrimaryHref: "/book",
        ctaSecondaryLabel: "EXPLORE ALL 5 EXPERIENCES",
        ctaSecondaryHref: "/experiences",
        isVisible: true,
        sortOrder: 1,
      },
    ])
    .onConflictDoNothing();

  const expIdByLegacyId = new Map<string, string>();
  for (let idx = 0; idx < EXPERIENCES.length; idx += 1) {
    const exp = EXPERIENCES[idx];
    const [inserted] = await db
      .insert(experiences)
      .values({
        slug: exp.slug,
        name: exp.name,
        tagline: exp.tagline,
        category: exp.category,
        priceStarting: exp.priceStarting,
        heroImageUrl: exp.heroImage,
        galleryImages: exp.galleryImages,
        description: exp.description,
        longDescription: exp.longDescription,
        features: exp.features,
        techSpecs: exp.techSpecs,
        idealFor: exp.idealFor,
        includedAddons: exp.includedAddons,
        popularAddons: exp.popularAddons,
        isFeatured: exp.featured,
        isPublished: true,
        sortOrder: idx,
      })
      .onConflictDoUpdate({
        target: experiences.slug,
        set: {
          name: exp.name,
          tagline: exp.tagline,
          priceStarting: exp.priceStarting,
        },
      })
      .returning({ id: experiences.id });
    if (inserted) {
      expIdByLegacyId.set(exp.id, inserted.id);
    }
  }

  for (let idx = 0; idx < ADD_ONS.length; idx += 1) {
    const addon = ADD_ONS[idx];
    await db
      .insert(addons)
      .values({
        slug: addon.id,
        name: addon.name,
        priceCents: parsePriceCents(addon.price),
        priceDisplay: addon.price,
        description: addon.description,
        iconName: addon.icon,
        isPublished: true,
        sortOrder: idx,
      })
      .onConflictDoNothing({ target: addons.slug });
  }

  for (let idx = 0; idx < OCCASIONS.length; idx += 1) {
    const occ = OCCASIONS[idx];
    const [insertedOcc] = await db
      .insert(occasions)
      .values({
        slug: occ.slug,
        title: occ.title,
        headline: occ.headline,
        subtitle: occ.subtitle,
        badge: occ.badge,
        heroImageUrl: occ.heroImage,
        whyChoosePoints: occ.whyChoosePoints,
        galleryImages: occ.galleryImages,
        features: occ.features,
        packagesStarting: occ.packagesStarting,
        isPublished: true,
        sortOrder: idx,
      })
      .onConflictDoUpdate({
        target: occasions.slug,
        set: {
          title: occ.title,
          headline: occ.headline,
        },
      })
      .returning({ id: occasions.id });

    if (insertedOcc) {
      for (let eIdx = 0; eIdx < occ.recommendedBoothIds.length; eIdx += 1) {
        const legacyBoothId = occ.recommendedBoothIds[eIdx];
        const expUuid = expIdByLegacyId.get(legacyBoothId);
        if (expUuid) {
          await db
            .insert(occasionExperiences)
            .values({
              occasionId: insertedOcc.id,
              experienceId: expUuid,
              sortOrder: eIdx,
            })
            .onConflictDoNothing();
        }
      }
    }
  }

  for (let idx = 0; idx < PRICING_TIERS.length; idx += 1) {
    const tier = PRICING_TIERS[idx];
    await db
      .insert(pricingPackages)
      .values({
        slug: tier.id,
        name: tier.name,
        badge: tier.badge,
        isPopular: Boolean(tier.popular),
        price: tier.price,
        deposit: tier.deposit,
        durationLabel: tier.duration,
        subtitle: tier.subtitle,
        experienceChoice: tier.boothChoice,
        features: tier.features,
        isPublished: true,
        sortOrder: idx,
      })
      .onConflictDoNothing({ target: pricingPackages.slug });
  }

  const [{ value: existingRates }] = await db.select({ value: count() }).from(hourlyRates);
  if (existingRates === 0) {
    await db.insert(hourlyRates).values(
      HOURLY_RATES.map((rate, idx) => ({
        hours: rate.hours,
        price: rate.price,
        note: rate.note,
        isPublished: true,
        sortOrder: idx,
      }))
    );
  }

  const [{ value: existingCaptures }] = await db
    .select({ value: count() })
    .from(galleryCaptures);
  if (existingCaptures === 0) {
    await db.insert(galleryCaptures).values(
      GALLERY_CAPTURES.map((cap, idx) => ({
        title: cap.title,
        category: cap.category,
        categoryLabel: cap.categoryLabel,
        location: cap.location,
        quote: cap.quote,
        imageUrl: cap.src,
        videoUrl: cap.videoSrc,
        aspectClass: cap.aspectClass,
        formatTag: cap.formatTag,
        badge: cap.badge,
        isGallerySpotlight: idx < 5,
        isPublished: true,
        sortOrder: idx,
      }))
    );
  }

  const [{ value: existingSlides }] = await db
    .select({ value: count() })
    .from(tunnelSlides);
  if (existingSlides === 0) {
    const tunnelFiles = Array.from({ length: 28 }, (_, i) => {
      const n = String(i + 1).padStart(2, "0");
      return {
        imageUrl: `/events/tunnel/ccb-${n}.jpg`,
        caption: `Click Click Booths Event Capture #${i + 1}`,
        isActive: true,
        sortOrder: i,
      };
    });
    await db.insert(tunnelSlides).values(tunnelFiles);
  }

  for (let idx = 0; idx < SERVICE_AREAS.length; idx += 1) {
    const area = SERVICE_AREAS[idx];
    await db
      .insert(serviceAreas)
      .values({
        slug: area.id,
        name: area.name,
        state: area.state,
        badge: area.badge,
        description: area.description,
        popularVenues: area.popularVenues,
        travelFeeLabel: area.travelFee,
        isPublished: true,
        sortOrder: idx,
      })
      .onConflictDoNothing({ target: serviceAreas.slug });
  }

  const [{ value: existingTestimonials }] = await db
    .select({ value: count() })
    .from(testimonials);
  if (existingTestimonials === 0) {
    await db.insert(testimonials).values(
      TESTIMONIALS.map((t, idx) => ({
        reviewerName: t.name,
        initials: t.initials,
        roleOrOccasion: t.roleOrOccasion,
        location: t.location,
        rating: t.rating,
        quote: t.quote,
        experienceUsed: t.experienceUsed,
        source: t.source,
        avatarUrl: t.avatar,
        eventDateLabel: t.date,
        isFeaturedHome: true,
        isPublished: true,
        sortOrder: idx,
      }))
    );
  }

  const [{ value: existingFaqs }] = await db.select({ value: count() }).from(faqs);
  if (existingFaqs === 0) {
    await db.insert(faqs).values(
      FAQS.map((f, idx) => ({
        category: f.category,
        question: f.question,
        answer: f.answer,
        pageScopes: ["home", "faq"],
        isPublished: true,
        sortOrder: idx,
      }))
    );
  }

  for (const post of BLOG_POSTS) {
    await db
      .insert(blogPosts)
      .values({
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        category: post.category,
        readTime: post.readTime,
        publishedAtLabel: post.publishedAt,
        publishedAt: new Date(post.publishedAt),
        authorName: post.author.name,
        authorRole: post.author.role,
        authorAvatarUrl: post.author.avatar,
        coverImageUrl: post.coverImage,
        contentParagraphs: post.content,
        tags: post.tags ?? [],
        status: "published",
      })
      .onConflictDoNothing({ target: blogPosts.slug });
  }

  const [demoGallery] = await db
    .insert(clientGalleries)
    .values({
      accessCode: "DEMO2026",
      clientEmail: "demo@clickclickbooths.com",
      eventTitle: "Sample Luxury Wedding Celebration",
      eventDate: "2026-06-20",
      venueLabel: "The Plaza Hotel, NYC",
      experienceMode: "Click Click Glam",
      paymentStatus: "Paid in Full",
      invoiceNumber: "INV-2026-001",
      allowPublicDownload: true,
      isActive: true,
    })
    .onConflictDoNothing({ target: clientGalleries.accessCode })
    .returning({ id: clientGalleries.id });

  if (demoGallery) {
    await db.insert(clientGalleryItems).values([
      {
        galleryId: demoGallery.id,
        mediaUrl: "/events/couple-glam-portrait.jpg",
        thumbnailUrl: "/events/couple-glam-portrait.jpg",
        mediaType: "image",
        title: "Glam Couple Portrait",
        sortOrder: 0,
      },
      {
        galleryId: demoGallery.id,
        mediaUrl: "/events/glam-bw-strip.jpg",
        thumbnailUrl: "/events/glam-bw-strip.jpg",
        mediaType: "image",
        title: "Celebrity B&W Print Strip",
        sortOrder: 1,
      },
      {
        galleryId: demoGallery.id,
        mediaUrl: "/events/luxury-wedding-venue.jpg",
        thumbnailUrl: "/events/luxury-wedding-venue.jpg",
        mediaType: "image",
        title: "Reception Ballroom Setup",
        sortOrder: 2,
      },
    ]);
  }

  console.log("Seed completed successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Database seed failed:", err);
  process.exit(1);
});
