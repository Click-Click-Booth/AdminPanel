import React from "react";
import { desc } from "drizzle-orm";
import { requireAdminPageAccess } from "@/lib/auth/admin-page";
import { requireDb } from "@/lib/db";
import { bookingReservations, contactInquiries } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { BookingsManager } from "@/components/admin/BookingsManager";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const access = await requireAdminPageAccess(["super_admin", "editor"]);
  if ("deniedError" in access) {
    return <AdminAccessDenied message={access.deniedError} />;
  }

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

  return (
    <AdminShell
      adminEmail={access.admin.email}
      adminName={access.admin.fullName}
      adminRole={access.admin.role}
      setupStatus={access.setupStatus}
    >
      <BookingsManager
        initialBookings={bookings.map((b) => ({
          ...b,
          createdAt: b.createdAt.toISOString(),
        }))}
        initialInquiries={inquiries.map((i) => ({
          ...i,
          createdAt: i.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
