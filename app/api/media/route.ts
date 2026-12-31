import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdminUser, recordAuditLog } from "@/lib/auth/admin";
import { requireDb } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { deleteR2Object } from "@/lib/storage/r2";
import { mediaCreateSchema } from "@/lib/validations/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminUser(["super_admin", "editor", "attendant"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get("folder");
    const db = requireDb();

    const rows =
      folder && folder !== "all"
        ? await db
            .select()
            .from(mediaAssets)
            .where(eq(mediaAssets.folder, folder))
            .orderBy(desc(mediaAssets.createdAt))
            .limit(200)
        : await db
            .select()
            .from(mediaAssets)
            .orderBy(desc(mediaAssets.createdAt))
            .limit(200);

    return NextResponse.json({ ok: true, assets: rows });
  } catch (err) {
    console.error("Failed to fetch media assets:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load media library." },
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
    const parsed = mediaCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid media asset." },
        { status: 400 }
      );
    }

    const db = requireDb();
    const [created] = await db
      .insert(mediaAssets)
      .values({
        title: parsed.data.title,
        altText: parsed.data.altText ?? parsed.data.title,
        storageKey: parsed.data.storageKey ?? null,
        fileType: parsed.data.fileType,
        mimeType: parsed.data.mimeType ?? null,
        fileSizeBytes: parsed.data.fileSizeBytes ?? null,
        originalUrl: parsed.data.originalUrl,
        optimizedUrl: parsed.data.optimizedUrl ?? parsed.data.originalUrl,
        thumbnailUrl: parsed.data.thumbnailUrl ?? null,
        folder: parsed.data.folder,
        tags: parsed.data.tags,
      })
      .returning();

    await recordAuditLog({
      admin: auth.admin,
      action: "CREATE",
      entityType: "media_asset",
      entityId: created.id,
      diffSummary: { title: created.title, folder: created.folder },
    });

    revalidatePath("/media");
    return NextResponse.json({ ok: true, asset: created }, { status: 201 });
  } catch (err) {
    console.error("Failed to save media record:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to save media asset." },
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
      return NextResponse.json({ ok: false, error: "Asset ID required." }, { status: 400 });
    }

    const db = requireDb();
    const [deleted] = await db
      .delete(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Media asset not found." },
        { status: 404 }
      );
    }

    if (deleted.storageKey) {
      await deleteR2Object(deleted.storageKey).catch((err) =>
        console.error("R2 object delete error:", err)
      );
    }

    await recordAuditLog({
      admin: auth.admin,
      action: "DELETE",
      entityType: "media_asset",
      entityId: deleted.id,
      diffSummary: { title: deleted.title },
    });

    revalidatePath("/media");
    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    console.error("Failed to delete media asset:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to delete media asset." },
      { status: 500 }
    );
  }
}
