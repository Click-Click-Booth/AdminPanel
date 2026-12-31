"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Trash2,
  KeyRound,
  Eye,
  EyeOff,
  Pencil,
  Save,
  X,
  Images,
  Check,
  Copy,
} from "lucide-react";

export interface ClientGalleryRow {
  id: string;
  accessCode: string;
  clientEmail: string;
  eventTitle: string;
  eventDate: string | null;
  venueLabel: string | null;
  experienceMode: string | null;
  paymentStatus: string;
  invoiceNumber: string | null;
  zipDownloadUrl: string | null;
  allowPublicDownload: boolean;
  isActive: boolean;
  items: {
    id: string;
    mediaUrl: string;
    mediaType: "image" | "video";
    title: string | null;
  }[];
}

interface MediaPickerItem {
  id: string;
  title: string;
  fileType: "image" | "video";
  originalUrl: string;
  thumbnailUrl: string | null;
  folder: string;
}

function CopyPinButton({ pin }: { pin: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pin);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy PIN ${pin}`}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-neutral-200 bg-white text-[11px] font-semibold text-neutral-600 hover:bg-neutral-50"
    >
      {status === "copied" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      <span aria-live="polite">
        {status === "copied" ? "Copied" : status === "failed" ? "Select to copy" : "Copy PIN"}
      </span>
    </button>
  );
}

export function ClientPortalsManager({
  initialGalleries,
  canDelete = true,
}: {
  initialGalleries: ClientGalleryRow[];
  canDelete?: boolean;
}) {
  const searchParams = useSearchParams();
  const [galleries, setGalleries] = useState<ClientGalleryRow[]>(initialGalleries);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [newGallery, setNewGallery] = useState<{ title: string; pin: string } | null>(null);

  const [form, setForm] = useState({
    clientEmail: "",
    eventTitle: "",
    eventDate: "",
    venueLabel: "",
    experienceMode: "Click Click Glam",
    paymentStatus: "Paid in Full",
    invoiceNumber: "",
    zipDownloadUrl: "",
    photoUrlsText: "",
  });

  // Pre-fill when launched from Bookings "Create Portal"
  useEffect(() => {
    const email = searchParams.get("email");
    const title = searchParams.get("title");
    const date = searchParams.get("date");
    const venue = searchParams.get("venue");
    const mode = searchParams.get("mode");
    if (email || title || date || venue || mode) {
      setForm((prev) => ({
        ...prev,
        clientEmail: email || prev.clientEmail,
        eventTitle: title || prev.eventTitle,
        eventDate: date || prev.eventDate,
        venueLabel: venue || prev.venueLabel,
        experienceMode: mode || prev.experienceMode,
      }));
    }
  }, [searchParams]);

  // Edit gallery state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    eventTitle: "",
    eventDate: "",
    venueLabel: "",
    experienceMode: "",
    paymentStatus: "",
    invoiceNumber: "",
    zipDownloadUrl: "",
    allowPublicDownload: true,
    addUrlsText: "",
    removeItemIds: [] as string[],
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Media library picker state
  const [pickerTarget, setPickerTarget] = useState<"create" | "edit" | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaPickerItem[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);

  const openMediaPicker = async (target: "create" | "edit") => {
    setPickerTarget(target);
    setLoadingMedia(true);
    try {
      const res = await fetch("/api/media");
      const data = await res.json();
      if (res.ok && data.ok) {
        setMediaAssets(data.assets);
      } else {
        setError(data.error || "Unable to load R2 media library.");
      }
    } finally {
      setLoadingMedia(false);
    }
  };

  const appendUrlToTarget = (url: string) => {
    if (pickerTarget === "create") {
      setForm((prev) => ({
        ...prev,
        photoUrlsText: prev.photoUrlsText
          ? `${prev.photoUrlsText.trimEnd()}\n${url}`
          : url,
      }));
    } else if (pickerTarget === "edit") {
      setEditForm((prev) => ({
        ...prev,
        addUrlsText: prev.addUrlsText
          ? `${prev.addUrlsText.trimEnd()}\n${url}`
          : url,
      }));
    }
  };

  const parseMediaUrls = (raw: string) =>
    raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((url) => ({
        mediaUrl: url,
        mediaType: /\.(mp4|webm|mov)(\?|$)/i.test(url)
          ? ("video" as const)
          : ("image" as const),
      }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNewGallery(null);
    setCreating(true);

    try {
      const res = await fetch("/api/client-galleries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientEmail: form.clientEmail,
          eventTitle: form.eventTitle,
          eventDate: form.eventDate || null,
          venueLabel: form.venueLabel || null,
          experienceMode: form.experienceMode || null,
          paymentStatus: form.paymentStatus,
          invoiceNumber: form.invoiceNumber || null,
          zipDownloadUrl: form.zipDownloadUrl || null,
          items: parseMediaUrls(form.photoUrlsText),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to create client gallery.");
        return;
      }
      setGalleries((prev) => [data.gallery, ...prev]);
      setNewGallery({ title: data.gallery.eventTitle, pin: data.gallery.accessCode });
      setForm({
        clientEmail: "",
        eventTitle: "",
        eventDate: "",
        venueLabel: "",
        experienceMode: "Click Click Glam",
        paymentStatus: "Paid in Full",
        invoiceNumber: "",
        zipDownloadUrl: "",
        photoUrlsText: "",
      });
    } finally {
      setCreating(false);
    }
  };

  const startEditing = (g: ClientGalleryRow) => {
    setEditingId(g.id);
    setEditForm({
      eventTitle: g.eventTitle,
      eventDate: g.eventDate || "",
      venueLabel: g.venueLabel || "",
      experienceMode: g.experienceMode || "",
      paymentStatus: g.paymentStatus,
      invoiceNumber: g.invoiceNumber || "",
      zipDownloadUrl: g.zipDownloadUrl || "",
      allowPublicDownload: g.allowPublicDownload,
      addUrlsText: "",
      removeItemIds: [],
    });
  };

  const handleSaveEdit = async (id: string) => {
    setSavingEdit(true);
    setError("");
    try {
      const res = await fetch("/api/client-galleries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          eventTitle: editForm.eventTitle,
          eventDate: editForm.eventDate || null,
          venueLabel: editForm.venueLabel || null,
          experienceMode: editForm.experienceMode || null,
          paymentStatus: editForm.paymentStatus,
          invoiceNumber: editForm.invoiceNumber || null,
          zipDownloadUrl: editForm.zipDownloadUrl || null,
          allowPublicDownload: editForm.allowPublicDownload,
          addItems: parseMediaUrls(editForm.addUrlsText),
          removeItemIds: editForm.removeItemIds,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to update gallery.");
        return;
      }
      setGalleries((prev) =>
        prev.map((g) => (g.id === id ? data.gallery : g))
      );
      setEditingId(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleActive = async (row: ClientGalleryRow) => {
    setError("");
    const res = await fetch("/api/client-galleries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, isActive: !row.isActive }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setError(data.error || "Unable to update gallery visibility.");
      return;
    }
    setGalleries((prev) =>
      prev.map((g) => (g.id === row.id ? { ...g, isActive: !row.isActive } : g))
    );
  };

  const deleteGallery = async (id: string) => {
    setError("");
    const res = await fetch(`/api/client-galleries?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setError(data.error || "Unable to delete gallery.");
      return;
    }
    setGalleries((prev) => prev.filter((g) => g.id !== id));
    setNewGallery(null);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
          Client Photo Portals
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Create and manage private event PIN albums unlocked by clients on{" "}
          <code className="font-mono">/client-portal</code>.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-neutral-200/80 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-neutral-950">
            <Plus className="h-4 w-4 text-brand-500" />
            <span>New Private Event Album</span>
          </div>
          <button
            type="button"
            onClick={() => openMediaPicker("create")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-800"
          >
            <Images className="h-3.5 w-3.5 text-brand-500" />
            <span>Pick from R2 Library</span>
          </button>
        </div>

        <p className="text-xs text-neutral-500">
          A secure event PIN is created for you when you publish.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            type="email"
            required
            placeholder="Client Email *"
            value={form.clientEmail}
            onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Event Title *"
            value={form.eventTitle}
            onChange={(e) => setForm({ ...form, eventTitle: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
          <input
            type="date"
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
          <input
            type="text"
            placeholder="Venue Label (e.g. The Plaza, NYC)"
            value={form.venueLabel}
            onChange={(e) => setForm({ ...form, venueLabel: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
          <input
            type="text"
            placeholder="Experience Mode (e.g. Click Click Glam)"
            value={form.experienceMode}
            onChange={(e) => setForm({ ...form, experienceMode: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
          <input
            type="text"
            placeholder="Payment Status"
            value={form.paymentStatus}
            onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
          <input
            type="text"
            placeholder="Invoice # (optional)"
            value={form.invoiceNumber}
            onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
          <input
            type="url"
            placeholder="Full ZIP Download URL (R2 link)"
            value={form.zipDownloadUrl}
            onChange={(e) => setForm({ ...form, zipDownloadUrl: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
          />
        </div>

        <textarea
          rows={3}
          placeholder="Paste photo or video CDN URLs (one per line) or click 'Pick from R2 Library'..."
          value={form.photoUrlsText}
          onChange={(e) => setForm({ ...form, photoUrlsText: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm font-mono"
        />

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        {newGallery && (
          <div
            role="status"
            className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex flex-wrap items-center gap-2"
          >
            <span>
              {newGallery.title} is published. Send the client this PIN:{" "}
              <strong className="font-mono text-sm">{newGallery.pin}</strong>
            </span>
            <CopyPinButton pin={newGallery.pin} />
          </div>
        )}

        <button
          type="submit"
          disabled={creating}
          className="px-5 py-2.5 rounded-full pink-gradient-button text-white text-xs font-bold uppercase tracking-wider shadow-md"
        >
          {creating ? "Creating Album..." : "Publish Client Gallery"}
        </button>
      </form>

      {pickerTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-3xl max-h-[80vh] rounded-3xl border border-neutral-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-neutral-950">
                  Select Media from R2 Library
                </h3>
                <p className="text-xs text-neutral-500">
                  Click any photo or video to add its URL to the album.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              {loadingMedia ? (
                <div className="py-12 text-center text-sm text-neutral-500">
                  Loading media assets...
                </div>
              ) : mediaAssets.length === 0 ? (
                <div className="py-12 text-center text-sm text-neutral-500">
                  No assets uploaded in Media Library yet.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {mediaAssets.map((asset) => {
                    const currentUrls =
                      pickerTarget === "create"
                        ? form.photoUrlsText
                        : editForm.addUrlsText;
                    const added = currentUrls.includes(asset.originalUrl);
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => appendUrlToTarget(asset.originalUrl)}
                        className={`text-left rounded-xl border overflow-hidden transition-all ${
                          added
                            ? "border-brand-500 ring-2 ring-brand-500/30"
                            : "border-neutral-200 hover:border-brand-300"
                        }`}
                      >
                        <div className="relative h-28 bg-neutral-950">
                          {asset.fileType === "video" ? (
                            <video
                              src={asset.originalUrl}
                              muted
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Image
                              src={asset.thumbnailUrl || asset.originalUrl}
                              alt={asset.title}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          )}
                          {added && (
                            <span className="absolute top-2 right-2 h-6 w-6 rounded-full bg-brand-500 text-white flex items-center justify-center">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="p-2 text-[11px] font-semibold text-neutral-800 truncate">
                          {asset.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {galleries.map((g) => {
          const isEditing = editingId === g.id;
          return (
            <div
              key={g.id}
              className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-brand-50 text-brand-700 border border-brand-200 text-xs font-mono font-bold">
                      <KeyRound className="h-3 w-3" />
                      {g.accessCode}
                    </span>
                    <CopyPinButton pin={g.accessCode} />
                    <h3 className="text-base font-extrabold text-neutral-950">
                      {g.eventTitle}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        g.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-neutral-200 text-neutral-600"
                      }`}
                    >
                      {g.isActive ? "Active" : "Paused"}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500">
                    {g.clientEmail} &bull; {g.venueLabel || "Venue TBD"} &bull;{" "}
                    {g.items.length} media items &bull; {g.paymentStatus}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      isEditing ? setEditingId(null) : startEditing(g)
                    }
                    className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 inline-flex items-center gap-1.5"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{isEditing ? "Close Edit" : "Edit"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleActive(g)}
                    className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 inline-flex items-center gap-1.5"
                  >
                    {g.isActive ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>{g.isActive ? "Disable" : "Enable"}</span>
                  </button>

                  {canDelete &&
                    (confirmDeleteId === g.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => deleteGallery(g.id)}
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
                        onClick={() => setConfirmDeleteId(g.id)}
                        className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                        title="Delete Gallery"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ))}
                </div>
              </div>

              {!isEditing && g.items.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {g.items.slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 bg-neutral-100 border border-neutral-200"
                    >
                      {item.mediaType === "video" ? (
                        <video
                          src={item.mediaUrl}
                          muted
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Image
                          src={item.mediaUrl}
                          alt={item.title || "Album capture"}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      )}
                    </div>
                  ))}
                  {g.items.length > 6 && (
                    <span className="text-xs font-semibold text-neutral-400 pl-1">
                      +{g.items.length - 6} more
                    </span>
                  )}
                </div>
              )}

              {isEditing && (
                <div className="pt-4 border-t border-neutral-100 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={editForm.eventTitle}
                      onChange={(e) =>
                        setEditForm({ ...editForm, eventTitle: e.target.value })
                      }
                      placeholder="Event Title"
                      className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <input
                      type="date"
                      value={editForm.eventDate}
                      onChange={(e) =>
                        setEditForm({ ...editForm, eventDate: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <input
                      type="text"
                      value={editForm.venueLabel}
                      onChange={(e) =>
                        setEditForm({ ...editForm, venueLabel: e.target.value })
                      }
                      placeholder="Venue Label"
                      className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <input
                      type="text"
                      value={editForm.experienceMode}
                      onChange={(e) =>
                        setEditForm({ ...editForm, experienceMode: e.target.value })
                      }
                      placeholder="Experience Mode"
                      className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <input
                      type="text"
                      value={editForm.paymentStatus}
                      onChange={(e) =>
                        setEditForm({ ...editForm, paymentStatus: e.target.value })
                      }
                      placeholder="Payment Status"
                      className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <input
                      type="text"
                      value={editForm.invoiceNumber}
                      onChange={(e) =>
                        setEditForm({ ...editForm, invoiceNumber: e.target.value })
                      }
                      placeholder="Invoice #"
                      className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <input
                      type="url"
                      value={editForm.zipDownloadUrl}
                      onChange={(e) =>
                        setEditForm({ ...editForm, zipDownloadUrl: e.target.value })
                      }
                      placeholder="ZIP Download URL"
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-neutral-700">
                      <input
                        type="checkbox"
                        checked={editForm.allowPublicDownload}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            allowPublicDownload: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-brand-500"
                      />
                      <span>Allow guest downloads</span>
                    </label>
                  </div>

                  {g.items.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                        Current Items (click X to mark for removal)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {g.items.map((item) => {
                          const marked = editForm.removeItemIds.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              className={`relative h-16 w-16 rounded-xl overflow-hidden border ${
                                marked
                                  ? "opacity-35 border-red-400"
                                  : "border-neutral-200"
                              }`}
                            >
                              {item.mediaType === "video" ? (
                                <video
                                  src={item.mediaUrl}
                                  muted
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Image
                                  src={item.mediaUrl}
                                  alt={item.title || "Item"}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                />
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    removeItemIds: marked
                                      ? prev.removeItemIds.filter((i) => i !== item.id)
                                      : [...prev.removeItemIds, item.id],
                                  }))
                                }
                                className="absolute top-1 right-1 h-5 w-5 rounded-full bg-neutral-950/80 text-white flex items-center justify-center"
                                title={marked ? "Undo remove" : "Remove item"}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                        Add More Photos / Videos
                      </span>
                      <button
                        type="button"
                        onClick={() => openMediaPicker("edit")}
                        className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                      >
                        <Images className="h-3.5 w-3.5" />
                        <span>Pick from R2 Library</span>
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Paste additional URLs (one per line)..."
                      value={editForm.addUrlsText}
                      onChange={(e) =>
                        setEditForm({ ...editForm, addUrlsText: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingEdit}
                    onClick={() => handleSaveEdit(g.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full pink-gradient-button text-white text-xs font-bold uppercase tracking-wider shadow-sm"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingEdit ? "Saving Changes..." : "Save Album Changes"}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
