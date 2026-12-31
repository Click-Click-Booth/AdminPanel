import React from "react";
import { and, desc, eq } from "drizzle-orm";
import { requireAdminPageAccess } from "@/lib/auth/admin-page";
import { requireDb } from "@/lib/db";
import {
  adminUsers,
  auditLogs,
  pageSections,
  siteSettings,
} from "@/lib/db/schema";
import { SITE_CONFIG } from "@/lib/constants";
import { GOOGLE_REVIEWS_URL } from "@/lib/data/testimonials";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const access = await requireAdminPageAccess(["super_admin", "editor"]);
  if ("deniedError" in access) {
    return <AdminAccessDenied message={access.deniedError} />;
  }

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

  const tunnelMeta = (tunnelSection?.metadataJson ?? {}) as {
    enabled?: boolean;
    durationMs?: number;
  };

  return (
    <AdminShell
      adminEmail={access.admin.email}
      adminName={access.admin.fullName}
      adminRole={access.admin.role}
      setupStatus={access.setupStatus}
    >
      <SettingsManager
        isSuperAdmin={access.admin.role === "super_admin"}
        initial={{
          businessName: settings?.businessName ?? SITE_CONFIG.name,
          tagline: settings?.tagline ?? SITE_CONFIG.tagline,
          description: settings?.description ?? SITE_CONFIG.description,
          phone: settings?.phone ?? SITE_CONFIG.phone,
          email: settings?.email ?? SITE_CONFIG.email,
          address: settings?.address ?? SITE_CONFIG.address,
          hours: settings?.hours ?? SITE_CONFIG.hours,
          clientPortalUrl: settings?.clientPortalUrl ?? "/client-portal",
          clientPortalLabel: settings?.clientPortalLabel ?? "Client Portal",
          defaultDepositAmount:
            settings?.defaultDepositAmount ?? SITE_CONFIG.depositAmount,
          galleryTurnaroundText:
            settings?.galleryTurnaroundText ?? SITE_CONFIG.galleryTurnaround,
          insuranceCoverageText:
            settings?.insuranceCoverageText ?? SITE_CONFIG.insuranceCoverage,
          googleReviewsUrl: settings?.googleReviewsUrl ?? GOOGLE_REVIEWS_URL,
          tunnelEnabled: tunnelMeta.enabled ?? tunnelSection?.isVisible ?? true,
          tunnelDurationMs: tunnelMeta.durationMs ?? 2600,
        }}
        team={team.map((m) => ({
          id: m.id,
          email: m.email,
          fullName: m.fullName,
          role: m.role,
          isActive: m.isActive,
        }))}
        logs={logs.map((l) => ({
          id: l.id,
          actorEmail: l.actorEmail,
          action: l.action,
          entityType: l.entityType,
          createdAt: l.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
