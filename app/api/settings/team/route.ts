import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdminUser, recordAuditLog } from "@/lib/auth/admin";
import { requireDb } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import {
  adminTeamCreateSchema,
  adminTeamUpdateSchema,
} from "@/lib/validations/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireAdminUser(["super_admin"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = adminTeamCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid team member." },
        { status: 400 }
      );
    }

    const db = requireDb();
    const [created] = await db
      .insert(adminUsers)
      .values({
        id: crypto.randomUUID(),
        email: parsed.data.email.toLowerCase(),
        fullName: parsed.data.fullName || null,
        role: parsed.data.role,
        isActive: true,
      })
      .returning();

    await recordAuditLog({
      admin: auth.admin,
      action: "CREATE",
      entityType: "admin_user",
      entityId: created.id,
      diffSummary: { email: created.email, role: created.role },
    });

    revalidatePath("/settings");
    return NextResponse.json({ ok: true, member: created }, { status: 201 });
  } catch (err: unknown) {
    const msg =
      err instanceof Error && err.message.includes("unique")
        ? "That email is already on the admin team."
        : "Unable to add team member.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminUser(["super_admin"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = adminTeamUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid update." },
        { status: 400 }
      );
    }

    if (parsed.data.id === auth.admin.id && parsed.data.isActive === false) {
      return NextResponse.json(
        { ok: false, error: "You cannot deactivate your own active admin account." },
        { status: 400 }
      );
    }

    const db = requireDb();
    const [updated] = await db
      .update(adminUsers)
      .set({
        ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
        ...(parsed.data.isActive !== undefined
          ? { isActive: parsed.data.isActive }
          : {}),
        ...(parsed.data.fullName !== undefined
          ? { fullName: parsed.data.fullName }
          : {}),
      })
      .where(eq(adminUsers.id, parsed.data.id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Team member not found." },
        { status: 404 }
      );
    }

    await recordAuditLog({
      admin: auth.admin,
      action: "UPDATE",
      entityType: "admin_user",
      entityId: updated.id,
      diffSummary: { role: updated.role, isActive: updated.isActive },
    });

    revalidatePath("/settings");
    return NextResponse.json({ ok: true, member: updated });
  } catch (err) {
    console.error("Team update error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update team member." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminUser(["super_admin"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ ok: false, error: "Member ID required." }, { status: 400 });
    }
    if (id === auth.admin.id) {
      return NextResponse.json(
        { ok: false, error: "You cannot delete your own active admin account." },
        { status: 400 }
      );
    }

    const db = requireDb();
    const [deleted] = await db
      .delete(adminUsers)
      .where(eq(adminUsers.id, id))
      .returning({ id: adminUsers.id, email: adminUsers.email });

    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Team member not found." },
        { status: 404 }
      );
    }

    await recordAuditLog({
      admin: auth.admin,
      action: "DELETE",
      entityType: "admin_user",
      entityId: deleted.id,
      diffSummary: { email: deleted.email },
    });

    revalidatePath("/settings");
    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    console.error("Team delete error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to remove team member." },
      { status: 500 }
    );
  }
}
