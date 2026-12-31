import { NextResponse } from "next/server";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdminUser, recordAuditLog } from "@/lib/auth/admin";
import { generateAccessCode } from "@/lib/access-code";
import { requireDb } from "@/lib/db";
import { clientGalleries, clientGalleryItems } from "@/lib/db/schema";
import { revalidatePublicSite } from "@/lib/revalidation/public-site";
import {
  clientGalleryCreateSchema,
  clientGalleryUpdateSchema,
} from "@/lib/validations/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminUser(["super_admin", "editor", "attendant"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const db = requireDb();
    const galleries = await db
      .select()
      .from(clientGalleries)
      .orderBy(desc(clientGalleries.createdAt));

    const items = await db
      .select()
      .from(clientGalleryItems)
      .orderBy(asc(clientGalleryItems.sortOrder));

    const itemsByGallery = new Map<string, typeof items>();
    for (const item of items) {
      const list = itemsByGallery.get(item.galleryId) ?? [];
      list.push(item);
      itemsByGallery.set(item.galleryId, list);
    }

    return NextResponse.json({
      ok: true,
      galleries: galleries.map((g) => ({
        ...g,
        items: itemsByGallery.get(g.id) ?? [],
      })),
    });
  } catch (err) {
    console.error("Failed to fetch client galleries:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load client galleries." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminUser(["super_admin", "editor", "attendant"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = clientGalleryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid gallery payload." },
        { status: 400 }
      );
    }

    const db = requireDb();
    const galleryValues = {
      clientEmail: parsed.data.clientEmail.toLowerCase(),
      eventTitle: parsed.data.eventTitle,
      eventDate: parsed.data.eventDate || null,
      venueLabel: parsed.data.venueLabel || null,
      experienceMode: parsed.data.experienceMode || null,
      paymentStatus: parsed.data.paymentStatus,
      invoiceNumber: parsed.data.invoiceNumber || null,
      zipDownloadUrl: parsed.data.zipDownloadUrl || null,
      allowPublicDownload: parsed.data.allowPublicDownload,
      isActive: parsed.data.isActive,
    };

    // A repeated PIN is very unlikely; if one comes up, try again with a new one.
    let created: typeof clientGalleries.$inferSelect | undefined;
    for (let attempt = 0; attempt < 3 && !created; attempt++) {
      [created] = await db
        .insert(clientGalleries)
        .values({ ...galleryValues, accessCode: generateAccessCode() })
        .onConflictDoNothing({ target: clientGalleries.accessCode })
        .returning();
    }
    if (!created) {
      throw new Error("Could not generate an unused event PIN.");
    }
    const galleryId = created.id;

    let createdItems: (typeof clientGalleryItems.$inferSelect)[] = [];
    if (parsed.data.items.length > 0) {
      createdItems = await db
        .insert(clientGalleryItems)
        .values(
          parsed.data.items.map((item, idx) => ({
            galleryId,
            mediaUrl: item.mediaUrl,
            thumbnailUrl: item.thumbnailUrl || item.mediaUrl,
            mediaType: item.mediaType,
            title: item.title || null,
            sortOrder: idx,
          }))
        )
        .returning();
    }

    await recordAuditLog({
      admin: auth.admin,
      action: "CREATE",
      entityType: "client_gallery",
      entityId: created.id,
      diffSummary: { accessCode: created.accessCode, itemCount: createdItems.length },
    });

    revalidatePath("/client-portals");
    await revalidatePublicSite({ paths: ["/client-portal"] });

    return NextResponse.json(
      { ok: true, gallery: { ...created, items: createdItems } },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to create client gallery:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create client gallery." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminUser(["super_admin", "editor", "attendant"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = clientGalleryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const db = requireDb();
    const [updated] = await db
      .update(clientGalleries)
      .set({
        ...(parsed.data.eventTitle !== undefined
          ? { eventTitle: parsed.data.eventTitle }
          : {}),
        ...(parsed.data.eventDate !== undefined
          ? { eventDate: parsed.data.eventDate }
          : {}),
        ...(parsed.data.venueLabel !== undefined
          ? { venueLabel: parsed.data.venueLabel }
          : {}),
        ...(parsed.data.experienceMode !== undefined
          ? { experienceMode: parsed.data.experienceMode }
          : {}),
        ...(parsed.data.paymentStatus !== undefined
          ? { paymentStatus: parsed.data.paymentStatus }
          : {}),
        ...(parsed.data.invoiceNumber !== undefined
          ? { invoiceNumber: parsed.data.invoiceNumber }
          : {}),
        ...(parsed.data.zipDownloadUrl !== undefined
          ? { zipDownloadUrl: parsed.data.zipDownloadUrl }
          : {}),
        ...(parsed.data.allowPublicDownload !== undefined
          ? { allowPublicDownload: parsed.data.allowPublicDownload }
          : {}),
        ...(parsed.data.isActive !== undefined
          ? { isActive: parsed.data.isActive }
          : {}),
      })
      .where(eq(clientGalleries.id, parsed.data.id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Client gallery not found." },
        { status: 404 }
      );
    }

    if (parsed.data.removeItemIds && parsed.data.removeItemIds.length > 0) {
      await db
        .delete(clientGalleryItems)
        .where(
          and(
            eq(clientGalleryItems.galleryId, updated.id),
            inArray(clientGalleryItems.id, parsed.data.removeItemIds)
          )
        );
    }

    const existingItems = await db
      .select()
      .from(clientGalleryItems)
      .where(eq(clientGalleryItems.galleryId, updated.id))
      .orderBy(asc(clientGalleryItems.sortOrder));

    if (parsed.data.addItems && parsed.data.addItems.length > 0) {
      const startOrder = existingItems.length;
      await db.insert(clientGalleryItems).values(
        parsed.data.addItems.map((item, idx) => ({
          galleryId: updated.id,
          mediaUrl: item.mediaUrl,
          thumbnailUrl: item.thumbnailUrl || item.mediaUrl,
          mediaType: item.mediaType,
          title: item.title || null,
          sortOrder: startOrder + idx,
        }))
      );
    }

    const finalItems = await db
      .select()
      .from(clientGalleryItems)
      .where(eq(clientGalleryItems.galleryId, updated.id))
      .orderBy(asc(clientGalleryItems.sortOrder));

    await recordAuditLog({
      admin: auth.admin,
      action: "UPDATE",
      entityType: "client_gallery",
      entityId: updated.id,
      diffSummary: {
        isActive: updated.isActive,
        paymentStatus: updated.paymentStatus,
        itemCount: finalItems.length,
      },
    });

    revalidatePath("/client-portals");
    await revalidatePublicSite({ paths: ["/client-portal"] });
    return NextResponse.json({
      ok: true,
      gallery: { ...updated, items: finalItems },
    });
  } catch (err) {
    console.error("Failed to update client gallery:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update client gallery." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminUser(["super_admin", "editor"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ ok: false, error: "Gallery ID required." }, { status: 400 });
    }

    const db = requireDb();
    const [deleted] = await db
      .delete(clientGalleries)
      .where(eq(clientGalleries.id, id))
      .returning({ id: clientGalleries.id, accessCode: clientGalleries.accessCode });

    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Client gallery not found." },
        { status: 404 }
      );
    }

    await recordAuditLog({
      admin: auth.admin,
      action: "DELETE",
      entityType: "client_gallery",
      entityId: deleted.id,
      diffSummary: { accessCode: deleted.accessCode },
    });

    revalidatePath("/client-portals");
    await revalidatePublicSite({ paths: ["/client-portal"] });
    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    console.error("Failed to delete client gallery:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to delete client gallery." },
      { status: 500 }
    );
  }
}
