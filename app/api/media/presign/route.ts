import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/admin";
import { isR2Configured } from "@/lib/env";
import { createPresignedR2UploadUrl } from "@/lib/storage/r2";
import { mediaPresignSchema } from "@/lib/validations/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireAdminUser(["super_admin", "editor", "attendant"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Cloudflare R2 credentials are not configured in .env.local yet. Complete Cloudflare R2 setup first.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = mediaPresignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid file metadata." },
        { status: 400 }
      );
    }

    const { filename, contentType, folder } = parsed.data;
    if (!contentType.startsWith("image/") && !contentType.startsWith("video/")) {
      return NextResponse.json(
        { ok: false, error: "Only image and video MIME types are supported." },
        { status: 400 }
      );
    }

    const sanitizedName =
      filename
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 120) || "media-upload";
    const datePrefix = new Date().toISOString().slice(0, 7);
    const storageKey = `${folder}/${datePrefix}/${crypto.randomUUID()}-${sanitizedName}`;

    const presigned = await createPresignedR2UploadUrl({
      storageKey,
      contentType,
    });

    return NextResponse.json({ ok: true, ...presigned });
  } catch (err) {
    console.error("Presign error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create upload URL." },
      { status: 500 }
    );
  }
}
