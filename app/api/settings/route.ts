import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdminUser, recordAuditLog } from "@/lib/auth/admin";
import { requireDb } from "@/lib/db";
import {
  adminUsers,
  auditLogs,
  pageSections,
  siteSettings,
} from "@/lib/db/schema";
import { revalidatePublicSite } from "@/lib/revalidation/public-site";
import { siteSettingsUpdateSchema } from "@/lib/validations/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminUser(["super_admin", "editor"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const db = requireDb();
    const [[settings], [tunnelSection], team, logs] = await Promise.all([
      db.select().from(siteSettings).where(eq(siteSettings.id, "default")).limit(1),
      db
        .select()
        .from(pageSections)
        .where(
          and(
            eq(pageSections.pageKey, "home"),
            eq(pageSections.sectionKey, "hero_tunnel")
          )
        )
        .limit(1),
      db.select().from(adminUsers).orderBy(desc(adminUsers.createdAt)),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(30),
    ]);

    return NextResponse.json({
      ok: true,
      settings: settings ?? null,
      tunnelSection: tunnelSection ?? null,
      team,
      logs,
    });
  } catch (err) {
    console.error("Failed to fetch settings:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminUser(["super_admin"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = siteSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings." },
        { status: 400 }
      );
    }

    const db = requireDb();
    const d = parsed.data;

    const [updatedSettings] = await db
      .insert(siteSettings)
      .values({
        id: "default",
        businessName: d.businessName,
        tagline: d.tagline,
        description: d.description,
        phone: d.phone,
        email: d.email,
        address: d.address,
        hours: d.hours,
        clientPortalUrl: d.clientPortalUrl,
        clientPortalLabel: d.clientPortalLabel,
        defaultDepositAmount: d.defaultDepositAmount,
        galleryTurnaroundText: d.galleryTurnaroundText,
        insuranceCoverageText: d.insuranceCoverageText,
        googleReviewsUrl: d.googleReviewsUrl || null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: {
          businessName: d.businessName,
          tagline: d.tagline,
          description: d.description,
          phone: d.phone,
          email: d.email,
          address: d.address,
          hours: d.hours,
          clientPortalUrl: d.clientPortalUrl,
          clientPortalLabel: d.clientPortalLabel,
          defaultDepositAmount: d.defaultDepositAmount,
          galleryTurnaroundText: d.galleryTurnaroundText,
          insuranceCoverageText: d.insuranceCoverageText,
          googleReviewsUrl: d.googleReviewsUrl || null,
          updatedAt: new Date(),
        },
      })
      .returning();

    if (d.tunnelEnabled !== undefined || d.tunnelDurationMs !== undefined) {
      await db
        .insert(pageSections)
        .values({
          pageKey: "home",
          sectionKey: "hero_tunnel",
          title: "3D WebGL Landing Tunnel",
          metadataJson: {
            enabled: d.tunnelEnabled ?? true,
            durationMs: d.tunnelDurationMs ?? 2600,
            ringCount: 10,
            accentColor: "#FF1E82",
          },
          isVisible: d.tunnelEnabled ?? true,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [pageSections.pageKey, pageSections.sectionKey],
          set: {
            isVisible: d.tunnelEnabled ?? true,
            metadataJson: {
              enabled: d.tunnelEnabled ?? true,
              durationMs: d.tunnelDurationMs ?? 2600,
              ringCount: 10,
              accentColor: "#FF1E82",
            },
            updatedAt: new Date(),
          },
        });
    }

    await recordAuditLog({
      admin: auth.admin,
      action: "UPDATE",
      entityType: "site_settings",
      entityId: "default",
      diffSummary: { businessName: d.businessName, tunnelEnabled: d.tunnelEnabled },
    });

    revalidatePath("/settings");
    await revalidatePublicSite({ paths: ["/"], tags: ["settings", "home"] });
    return NextResponse.json({ ok: true, settings: updatedSettings });
  } catch (err) {
    console.error("Failed to save settings:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to save settings." },
      { status: 500 }
    );
  }
}
