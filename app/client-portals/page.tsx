import React, { Suspense } from "react";
import { asc, desc } from "drizzle-orm";
import { requireAdminPageAccess } from "@/lib/auth/admin-page";
import { requireDb } from "@/lib/db";
import { clientGalleries, clientGalleryItems } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { ClientPortalsManager } from "@/components/admin/ClientPortalsManager";

export const dynamic = "force-dynamic";

export default async function ClientPortalsPage() {
  const access = await requireAdminPageAccess();
  if ("deniedError" in access) {
    return <AdminAccessDenied message={access.deniedError} />;
  }

  const db = requireDb();
  const [galleries, items] = await Promise.all([
    db.select().from(clientGalleries).orderBy(desc(clientGalleries.createdAt)),
    db.select().from(clientGalleryItems).orderBy(asc(clientGalleryItems.sortOrder)),
  ]);

  const byGallery = new Map<string, typeof items>();
  for (const item of items) {
    const list = byGallery.get(item.galleryId) ?? [];
    list.push(item);
    byGallery.set(item.galleryId, list);
  }

  return (
    <AdminShell
      adminEmail={access.admin.email}
      adminName={access.admin.fullName}
      adminRole={access.admin.role}
      setupStatus={access.setupStatus}
    >
      <Suspense fallback={<div className="p-8 text-sm text-neutral-500">Loading portals...</div>}>
        <ClientPortalsManager
          canDelete={access.admin.role !== "attendant"}
          initialGalleries={galleries.map((g) => ({
            ...g,
            items: byGallery.get(g.id) ?? [],
          }))}
        />
      </Suspense>
    </AdminShell>
  );
}
