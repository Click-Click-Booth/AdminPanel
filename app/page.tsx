import React from "react";
import Link from "next/link";
import { count, desc } from "drizzle-orm";
import {
  CalendarCheck2,
  Mail,
  FolderLock,
  Images,
  Sparkles,
  MessageSquareQuote,
  FileText,
  ArrowRight,
  Clock,
} from "lucide-react";
import { requireAdminPageAccess } from "@/lib/auth/admin-page";
import { requireDb } from "@/lib/db";
import {
  auditLogs,
  blogPosts,
  bookingReservations,
  clientGalleries,
  contactInquiries,
  experiences,
  galleryCaptures,
  mediaAssets,
  testimonials,
} from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const access = await requireAdminPageAccess();
  if ("deniedError" in access) {
    return <AdminAccessDenied message={access.deniedError} />;
  }

  const canViewLeads = access.admin.role !== "attendant";
  const db = requireDb();
  const [
    [bookingCount],
    [inquiryCount],
    [portalCount],
    [mediaCount],
    [experienceCount],
    [captureCount],
    [reviewCount],
    [blogCount],
    recentBookings,
    recentLogs,
  ] = await Promise.all([
    canViewLeads ? db.select({ value: count() }).from(bookingReservations) : Promise.resolve([{ value: 0 }]),
    canViewLeads ? db.select({ value: count() }).from(contactInquiries) : Promise.resolve([{ value: 0 }]),
    db.select({ value: count() }).from(clientGalleries),
    db.select({ value: count() }).from(mediaAssets),
    db.select({ value: count() }).from(experiences),
    db.select({ value: count() }).from(galleryCaptures),
    db.select({ value: count() }).from(testimonials),
    db.select({ value: count() }).from(blogPosts),
    canViewLeads
      ? db
          .select()
          .from(bookingReservations)
          .orderBy(desc(bookingReservations.createdAt))
          .limit(5)
      : Promise.resolve([]),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(8),
  ]);

  const kpis = [
    ...(canViewLeads
      ? [
          {
            label: "Date Hold Bookings",
            value: bookingCount.value,
            href: "/bookings",
            icon: CalendarCheck2,
          },
          {
            label: "Contact Inquiries",
            value: inquiryCount.value,
            href: "/bookings",
            icon: Mail,
          },
        ]
      : []),
    {
      label: "Client Photo Portals",
      value: portalCount.value,
      href: "/client-portals",
      icon: FolderLock,
    },
    {
      label: "R2 Media Assets",
      value: mediaCount.value,
      href: "/media",
      icon: Images,
    },
  ];

  const catalogStats = [
    { label: "Experiences", value: experienceCount.value, icon: Sparkles },
    { label: "Gallery Captures", value: captureCount.value, icon: Images },
    { label: "Client Reviews", value: reviewCount.value, icon: MessageSquareQuote },
    { label: "Blog Articles", value: blogCount.value, icon: FileText },
  ];

  return (
    <AdminShell
      adminEmail={access.admin.email}
      adminName={access.admin.fullName}
      adminRole={access.admin.role}
      setupStatus={access.setupStatus}
    >
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
              Operations Overview
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              Live leads, private event galleries, and Cloudflare R2 media controls.
            </p>
          </div>
          <Link
            href="/client-portals"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full pink-gradient-button text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-brand-500/25"
          >
            <span>Create Client Portal</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="p-5 rounded-2xl bg-white border border-neutral-200/80 hover:border-brand-300 transition-all shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-500">
                    {item.label}
                  </span>
                  <div className="h-9 w-9 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold tracking-tight text-neutral-950">
                  {item.value}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {catalogStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="px-4 py-3.5 rounded-2xl bg-white border border-neutral-200/70 flex items-center gap-3"
              >
                <Icon className="h-4 w-4 text-neutral-400 shrink-0" />
                <div>
                  <div className="text-lg font-extrabold text-neutral-950 leading-none">
                    {stat.value}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {canViewLeads && (
            <div className="lg:col-span-7 bg-white rounded-2xl border border-neutral-200/80 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-neutral-950">
                  Recent $100 Date Hold Requests
                </h2>
                <Link
                  href="/bookings"
                  className="text-xs font-bold text-brand-500 hover:text-brand-600"
                >
                  View All &rarr;
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="py-10 text-center text-sm text-neutral-400 border border-dashed border-neutral-200 rounded-xl">
                  No reservation requests yet. Submissions from <code className="font-mono">/book</code> appear here automatically.
                </div>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {recentBookings.map((b) => (
                    <div
                      key={b.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-sm font-bold text-neutral-950">
                          {b.fullName}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {b.eventDate} &bull; {b.venue || "Venue TBD"} &bull; {b.phone}
                        </div>
                      </div>
                      <span className="self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-50 text-brand-600 border border-brand-200">
                        {b.status.replace("_", " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className={`${canViewLeads ? "lg:col-span-5" : "lg:col-span-12"} bg-white rounded-2xl border border-neutral-200/80 p-5 sm:p-6 space-y-4`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-neutral-950">
                Recent Admin Activity
              </h2>
              <Clock className="h-4 w-4 text-neutral-400" />
            </div>

            {recentLogs.length === 0 ? (
              <div className="py-10 text-center text-sm text-neutral-400 border border-dashed border-neutral-200 rounded-xl">
                Admin actions will be logged here for safety.
              </div>
            ) : (
              <div className="space-y-3">
                {recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="text-xs border-l-2 border-brand-300 pl-3 py-0.5"
                  >
                    <div className="font-bold text-neutral-900">
                      {log.action} &bull; {log.entityType}
                    </div>
                    <div className="text-neutral-500">
                      {log.actorEmail || "Admin"} &bull;{" "}
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
