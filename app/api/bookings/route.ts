import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdminUser, recordAuditLog } from "@/lib/auth/admin";
import { requireDb } from "@/lib/db";
import { bookingReservations, contactInquiries } from "@/lib/db/schema";
import { bookingUpdateSchema, inquiryUpdateSchema } from "@/lib/validations/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminUser(["super_admin", "editor", "attendant"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const db = requireDb();
    const [bookings, inquiries] = await Promise.all([
      db
        .select()
        .from(bookingReservations)
        .orderBy(desc(bookingReservations.createdAt))
        .limit(200),
      db
        .select()
        .from(contactInquiries)
        .orderBy(desc(contactInquiries.createdAt))
        .limit(200),
    ]);

    return NextResponse.json({ ok: true, bookings, inquiries });
  } catch (err) {
    console.error("Failed to fetch leads:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load bookings and inquiries." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminUser(["super_admin", "editor"]);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const db = requireDb();

    if (body?.kind === "inquiry") {
      const parsed = inquiryUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload." },
          { status: 400 }
        );
      }

      const [updated] = await db
        .update(contactInquiries)
        .set({
          ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
          ...(parsed.data.adminNotes !== undefined
            ? { adminNotes: parsed.data.adminNotes }
            : {}),
        })
        .where(eq(contactInquiries.id, parsed.data.id))
        .returning();

      if (!updated) {
        return NextResponse.json(
          { ok: false, error: "Inquiry not found." },
          { status: 404 }
        );
      }

      await recordAuditLog({
        admin: auth.admin,
        action: "UPDATE",
        entityType: "contact_inquiry",
        entityId: updated.id,
        diffSummary: { status: updated.status },
      });

      revalidatePath("/bookings");
      return NextResponse.json({ ok: true, inquiry: updated });
    }

    const parsed = bookingUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(bookingReservations)
      .set({
        ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        ...(parsed.data.honeybookProjectUrl !== undefined
          ? { honeybookProjectUrl: parsed.data.honeybookProjectUrl }
          : {}),
        ...(parsed.data.internalNotes !== undefined
          ? { internalNotes: parsed.data.internalNotes }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(bookingReservations.id, parsed.data.id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Booking reservation not found." },
        { status: 404 }
      );
    }

    await recordAuditLog({
      admin: auth.admin,
      action: "UPDATE",
      entityType: "booking_reservation",
      entityId: updated.id,
      diffSummary: { status: updated.status },
    });

    revalidatePath("/bookings");
    return NextResponse.json({ ok: true, booking: updated });
  } catch (err) {
    console.error("Failed to update lead:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update lead record." },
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
    const kind = searchParams.get("kind") || "booking";
    if (!id) {
      return NextResponse.json({ ok: false, error: "Record ID required." }, { status: 400 });
    }

    const db = requireDb();

    if (kind === "inquiry") {
      const [deleted] = await db
        .delete(contactInquiries)
        .where(eq(contactInquiries.id, id))
        .returning({ id: contactInquiries.id, email: contactInquiries.email });
      if (!deleted) {
        return NextResponse.json({ ok: false, error: "Inquiry not found." }, { status: 404 });
      }
      await recordAuditLog({
        admin: auth.admin,
        action: "DELETE",
        entityType: "contact_inquiry",
        entityId: deleted.id,
        diffSummary: { email: deleted.email },
      });
      revalidatePath("/bookings");
      return NextResponse.json({ ok: true, id: deleted.id });
    }

    const [deleted] = await db
      .delete(bookingReservations)
      .where(eq(bookingReservations.id, id))
      .returning({ id: bookingReservations.id, email: bookingReservations.email });
    if (!deleted) {
      return NextResponse.json({ ok: false, error: "Booking not found." }, { status: 404 });
    }
    await recordAuditLog({
      admin: auth.admin,
      action: "DELETE",
      entityType: "booking_reservation",
      entityId: deleted.id,
      diffSummary: { email: deleted.email },
    });
    revalidatePath("/bookings");
    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    console.error("Failed to delete lead:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to delete record." },
      { status: 500 }
    );
  }
}
