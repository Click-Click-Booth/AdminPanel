import React from "react";
import { desc } from "drizzle-orm";
import { requireAdminPageAccess } from "@/lib/auth/admin-page";
import { requireDb } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { MediaManager } from "@/components/admin/MediaManager";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const access = await requireAdminPageAccess();
  if ("deniedError" in access) {
    return <AdminAccessDenied message={access.deniedError} />;
  }

  const db = requireDb();
  const assets = await db
    .select()
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.createdAt))
    .limit(200);

  return (
    <AdminShell
      adminEmail={access.admin.email}
      adminName={access.admin.fullName}
      adminRole={access.admin.role}
      setupStatus={access.setupStatus}
    >
      <MediaManager
        r2Configured={access.setupStatus.r2Configured}
        canDelete={access.admin.role !== "attendant"}
        initialAssets={assets.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
