"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Download,
  Search,
  ExternalLink,
  Trash2,
  Save,
  FolderPlus,
  Check,
} from "lucide-react";

export interface BookingRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  eventDate: string;
  venue: string | null;
  experienceInterest: string | null;
  callPreference: string | null;
  notes: string | null;
  status: string;
  depositAmount: number;
  honeybookProjectUrl: string | null;
  internalNotes: string | null;
  createdAt: string;
}

export interface InquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  eventType: string | null;
  eventDate: string | null;
  venue: string | null;
  message: string;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

const BOOKING_STATUSES = [
  "new",
  "called",
  "proposal_sent",
  "deposit_paid",
  "confirmed",
  "completed",
  "cancelled",
] as const;

const INQUIRY_STATUSES = ["unread", "replied", "archived"] as const;

export function BookingsManager({
  initialBookings,
  initialInquiries,
}: {
  initialBookings: BookingRow[];
  initialInquiries: InquiryRow[];
}) {
  const [tab, setTab] = useState<"bookings" | "inquiries">("bookings");
  const [bookings, setBookings] = useState<BookingRow[]>(initialBookings);
  const [inquiries, setInquiries] = useState<InquiryRow[]>(initialInquiries);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [bookingEdits, setBookingEdits] = useState<
    Record<string, { honeybookProjectUrl: string; internalNotes: string }>
  >({});
  const [inquiryEdits, setInquiryEdits] = useState<Record<string, string>>({});

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.fullName.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        (b.venue || "").toLowerCase().includes(q) ||
        b.phone.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, search, statusFilter]);

  const filteredInquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((i) => {
      const matchesStatus = statusFilter === "all" || i.status === statusFilter;
      const matchesQuery =
        !q ||
        i.name.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        (i.venue || "").toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [inquiries, search, statusFilter]);

  const markSaved = (id: string) => {
    setSavedId(id);
    setTimeout(() => {
      setSavedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const updateBooking = async (
    id: string,
    patch: {
      status?: string;
      honeybookProjectUrl?: string | null;
      internalNotes?: string | null;
    }
  ) => {
    setSavingId(id);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Update failed.");
        return;
      }
      setBookings((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...data.booking } : row))
      );
      markSaved(id);
    } finally {
      setSavingId(null);
    }
  };

  const updateInquiry = async (
    id: string,
    patch: { status?: string; adminNotes?: string | null }
  ) => {
    setSavingId(id);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "inquiry", id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Update failed.");
        return;
      }
      setInquiries((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...data.inquiry } : row))
      );
      markSaved(id);
    } finally {
      setSavingId(null);
    }
  };

  const deleteLead = async (kind: "booking" | "inquiry", id: string) => {
    setSavingId(id);
    setError("");
    try {
      const res = await fetch(
        `/api/bookings?kind=${kind}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to delete record.");
        return;
      }
      if (kind === "booking") {
        setBookings((prev) => prev.filter((row) => row.id !== id));
      } else {
        setInquiries((prev) => prev.filter((row) => row.id !== id));
      }
      setConfirmDeleteId(null);
    } finally {
      setSavingId(null);
    }
  };

  const buildPortalHref = (b: BookingRow) => {
    const params = new URLSearchParams({
      email: b.email,
      title: `${b.fullName} Celebration`,
      date: b.eventDate,
      ...(b.venue ? { venue: b.venue } : {}),
      ...(b.experienceInterest ? { mode: b.experienceInterest } : {}),
    });
    return `/client-portals?${params.toString()}`;
  };

  const exportCsv = () => {
    const rows =
      tab === "bookings"
        ? [
            ["Name", "Email", "Phone", "Event Date", "Venue", "Interest", "Status"],
            ...filteredBookings.map((b) => [
              b.fullName,
              b.email,
              b.phone,
              b.eventDate,
              b.venue || "",
              b.experienceInterest || "",
              b.status,
            ]),
          ]
        : [
            ["Name", "Email", "Phone", "Event Type", "Event Date", "Venue", "Status", "Message"],
            ...filteredInquiries.map((i) => [
              i.name,
              i.email,
              i.phone || "",
              i.eventType || "",
              i.eventDate || "",
              i.venue || "",
              i.status,
              i.message,
            ]),
          ];

    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `click-click-${tab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
            Bookings &amp; Inquiries
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Track $100 date hold requests, call follow-ups, and HoneyBook project links.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-neutral-200 text-xs font-bold text-neutral-800 hover:bg-neutral-50"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-neutral-200/80">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("bookings");
              setStatusFilter("all");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === "bookings"
                ? "bg-brand-500 text-white"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            $100 Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("inquiries");
              setStatusFilter("all");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === "inquiries"
                ? "bg-brand-500 text-white"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            Contact Inquiries ({inquiries.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search client, email, venue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold bg-white"
          >
            <option value="all">All Statuses</option>
            {(tab === "bookings" ? BOOKING_STATUSES : INQUIRY_STATUSES).map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {tab === "bookings" ? (
        <div className="space-y-3">
          {filteredBookings.length === 0 ? (
            <div className="p-10 bg-white rounded-2xl border border-neutral-200 text-center text-sm text-neutral-500">
              No matching booking reservations found.
            </div>
          ) : (
            filteredBookings.map((b) => {
              const draft = bookingEdits[b.id] ?? {
                honeybookProjectUrl: b.honeybookProjectUrl || "",
                internalNotes: b.internalNotes || "",
              };
              const isDirty =
                draft.honeybookProjectUrl !== (b.honeybookProjectUrl || "") ||
                draft.internalNotes !== (b.internalNotes || "");

              return (
                <div
                  key={b.id}
                  className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-neutral-950">
                          {b.fullName}
                        </h3>
                        <span className="text-xs text-neutral-500 font-medium">
                          &bull; {b.eventDate}
                        </span>
                        {savedId === b.id && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                            <Check className="h-3 w-3" />
                            Saved
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <a href={`mailto:${b.email}`} className="underline">
                          {b.email}
                        </a>
                        <span>&bull;</span>
                        <a href={`tel:${b.phone}`} className="underline">
                          {b.phone}
                        </a>
                        {b.venue && (
                          <>
                            <span>&bull;</span>
                            <span>{b.venue}</span>
                          </>
                        )}
                        {b.experienceInterest && (
                          <>
                            <span>&bull;</span>
                            <span className="font-semibold text-neutral-700">
                              {b.experienceInterest}
                            </span>
                          </>
                        )}
                        {b.callPreference && (
                          <>
                            <span>&bull;</span>
                            <span>Call: {b.callPreference}</span>
                          </>
                        )}
                        <span>&bull;</span>
                        <span className="text-neutral-400">
                          Requested {new Date(b.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {b.notes && (
                        <p className="text-xs text-neutral-500 mt-2 bg-neutral-50 p-2.5 rounded-xl">
                          {b.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={b.status}
                        disabled={savingId === b.id}
                        onChange={(e) => updateBooking(b.id, { status: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-bold uppercase tracking-wider bg-neutral-50"
                      >
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.replace("_", " ")}
                          </option>
                        ))}
                      </select>

                      <Link
                        href={buildPortalHref(b)}
                        className="px-3 py-2 rounded-xl border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <FolderPlus className="h-3.5 w-3.5" />
                        <span>Create Portal</span>
                      </Link>

                      {b.honeybookProjectUrl && (
                        <a
                          href={b.honeybookProjectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl border border-neutral-200 text-neutral-600 hover:text-brand-600"
                          title="Open HoneyBook Project"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}

                      {confirmDeleteId === b.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={savingId === b.id}
                            onClick={() => deleteLead("booking", b.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-lg border border-neutral-200 text-[11px] font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(b.id)}
                          className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                          title="Delete booking"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-neutral-100 items-center">
                    <input
                      type="url"
                      placeholder="HoneyBook Project URL"
                      value={draft.honeybookProjectUrl}
                      onChange={(e) =>
                        setBookingEdits((prev) => ({
                          ...prev,
                          [b.id]: { ...draft, honeybookProjectUrl: e.target.value },
                        }))
                      }
                      className="md:col-span-5 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Internal call notes"
                      value={draft.internalNotes}
                      onChange={(e) =>
                        setBookingEdits((prev) => ({
                          ...prev,
                          [b.id]: { ...draft, internalNotes: e.target.value },
                        }))
                      }
                      className="md:col-span-5 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <button
                      type="button"
                      disabled={!isDirty || savingId === b.id}
                      onClick={() =>
                        updateBooking(b.id, {
                          honeybookProjectUrl: draft.honeybookProjectUrl.trim() || null,
                          internalNotes: draft.internalNotes.trim() || null,
                        })
                      }
                      className="md:col-span-2 px-3 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInquiries.length === 0 ? (
            <div className="p-10 bg-white rounded-2xl border border-neutral-200 text-center text-sm text-neutral-500">
              No matching contact inquiries found.
            </div>
          ) : (
            filteredInquiries.map((inq) => {
              const noteDraft = inquiryEdits[inq.id] ?? (inq.adminNotes || "");
              const isDirty = noteDraft !== (inq.adminNotes || "");

              return (
                <div
                  key={inq.id}
                  className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-neutral-950">
                          {inq.name}
                        </h3>
                        {savedId === inq.id && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                            <Check className="h-3 w-3" />
                            Saved
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-600 mt-0.5 space-x-2">
                        <span>{inq.email}</span>
                        {inq.phone && <span>&bull; {inq.phone}</span>}
                        {inq.eventType && <span>&bull; {inq.eventType}</span>}
                        {inq.eventDate && <span>&bull; {inq.eventDate}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-start">
                      <select
                        value={inq.status}
                        disabled={savingId === inq.id}
                        onChange={(e) => updateInquiry(inq.id, { status: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-bold uppercase tracking-wider bg-neutral-50"
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      {confirmDeleteId === inq.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={savingId === inq.id}
                            onClick={() => deleteLead("inquiry", inq.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-lg border border-neutral-200 text-[11px] font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(inq.id)}
                          className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                          title="Delete inquiry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-neutral-700 bg-neutral-50 p-3 rounded-xl">
                    {inq.message}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Staff follow-up note"
                      value={noteDraft}
                      onChange={(e) =>
                        setInquiryEdits((prev) => ({
                          ...prev,
                          [inq.id]: e.target.value,
                        }))
                      }
                      className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <button
                      type="button"
                      disabled={!isDirty || savingId === inq.id}
                      onClick={() =>
                        updateInquiry(inq.id, {
                          adminNotes: noteDraft.trim() || null,
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Note</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
