"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  Upload,
  Copy,
  Check,
  Trash2,
  Film,
  Image as ImageIcon,
  Search,
  Link2,
} from "lucide-react";

export interface MediaAssetRow {
  id: string;
  title: string;
  fileType: "image" | "video";
  mimeType: string | null;
  fileSizeBytes: number | null;
  originalUrl: string;
  thumbnailUrl: string | null;
  folder: string;
  createdAt: string;
}

const FOLDERS = [
  "all",
  "tunnel",
  "360",
  "glam",
  "weddings",
  "corporate",
  "social",
  "keychain",
  "blog",
  "client-portals",
  "general",
] as const;

function formatBytes(bytes: number | null): string {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaManager({
  initialAssets,
  r2Configured,
  canDelete = true,
}: {
  initialAssets: MediaAssetRow[];
  r2Configured: boolean;
  canDelete?: boolean;
}) {
  const [assets, setAssets] = useState<MediaAssetRow[]>(initialAssets);
  const [selectedFolder, setSelectedFolder] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "video">("all");
  const [search, setSearch] = useState("");
  const [uploadFolder, setUploadFolder] = useState<string>("360");
  const [isDragging, setIsDragging] = useState(false);
  const [queueStatus, setQueueStatus] = useState<{
    current: number;
    total: number;
    name: string;
    percent: number;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showUrlForm, setShowUrlForm] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const [manualType, setManualType] = useState<"image" | "video">("video");
  const [savingUrl, setSavingUrl] = useState(false);
  const [error, setError] = useState("");

  const uploadBatch = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;

    setError("");
    for (let i = 0; i < list.length; i += 1) {
      const file = list[i];
      setQueueStatus({
        current: i + 1,
        total: list.length,
        name: file.name,
        percent: 0,
      });

      try {
        const presignRes = await fetch("/api/media/presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type || "application/octet-stream",
            folder: uploadFolder,
          }),
        });
        const presignData = await presignRes.json();
        if (!presignRes.ok || !presignData.ok) {
          setError(presignData.error || `Failed presign for ${file.name}.`);
          break;
        }

        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("PUT", presignData.uploadUrl);
          xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) {
              setQueueStatus({
                current: i + 1,
                total: list.length,
                name: file.name,
                percent: Math.round((ev.loaded / ev.total) * 100),
              });
            }
          };
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) resolve();
            else reject(new Error(`Upload failed with HTTP ${xhr.status}`));
          };
          xhr.onerror = () => reject(new Error("Upload network error"));
          xhr.send(file);
        });

        const fileType = file.type.startsWith("video/") ? "video" : "image";
        const registerRes = await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: file.name.replace(/\.[^.]+$/, ""),
            storageKey: presignData.storageKey,
            fileType,
            mimeType: file.type,
            fileSizeBytes: file.size,
            originalUrl: presignData.publicUrl,
            folder: uploadFolder,
          }),
        });
        const registerData = await registerRes.json();
        if (!registerRes.ok || !registerData.ok) {
          setError(
            registerData.error || `Uploaded ${file.name}, but failed to save database row.`
          );
          break;
        }

        setAssets((prev) => [registerData.asset, ...prev]);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : `Upload failed on ${file.name}.`);
        break;
      }
    }
    setQueueStatus(null);
  };

  const handleRegisterUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSavingUrl(true);
    try {
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: manualTitle,
          fileType: manualType,
          originalUrl: manualUrl,
          folder: uploadFolder,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to register media URL.");
        return;
      }
      setAssets((prev) => [data.asset, ...prev]);
      setManualTitle("");
      setManualUrl("");
      setShowUrlForm(false);
    } finally {
      setSavingUrl(false);
    }
  };

  const handleCopy = async (id: string, url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDelete = async (id: string) => {
    setError("");
    const res = await fetch(`/api/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setError(data.error || "Unable to delete media asset.");
      return;
    }
    setAssets((prev) => prev.filter((a) => a.id !== id));
    setConfirmDeleteId(null);
  };

  const visibleAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      const matchFolder = selectedFolder === "all" || a.folder === selectedFolder;
      const matchType = typeFilter === "all" || a.fileType === typeFilter;
      const matchSearch = !q || a.title.toLowerCase().includes(q);
      return matchFolder && matchType && matchSearch;
    });
  }, [assets, selectedFolder, typeFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
            Media Library &amp; Cloudflare R2
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Batch upload 360 videos, Glam portraits, and tunnel images straight from your browser to Cloudflare R2.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowUrlForm((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-bold text-neutral-800 hover:bg-neutral-50"
        >
          <Link2 className="h-3.5 w-3.5 text-brand-500" />
          <span>{showUrlForm ? "Close URL Form" : "Register External URL"}</span>
        </button>
      </div>

      {showUrlForm && (
        <form
          onSubmit={handleRegisterUrl}
          className="bg-white p-5 rounded-2xl border border-neutral-200/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
        >
          <input
            type="text"
            required
            placeholder="Title (e.g. Cipriani 360 Spin)"
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            className="sm:col-span-3 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
          />
          <input
            type="url"
            required
            placeholder="https://media.clickclickbooths.com/..."
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            className="sm:col-span-5 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
          />
          <select
            value={manualType}
            onChange={(e) => setManualType(e.target.value as "image" | "video")}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-neutral-200 text-xs bg-white font-semibold"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <button
            type="submit"
            disabled={savingUrl}
            className="sm:col-span-2 py-2 px-4 rounded-xl pink-gradient-button text-white text-xs font-bold"
          >
            {savingUrl ? "Saving..." : "Save URL"}
          </button>
        </form>
      )}

      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-neutral-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Target Folder:
            </label>
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold bg-neutral-50"
            >
              {FOLDERS.filter((f) => f !== "all").map((folder) => (
                <option key={folder} value={folder}>
                  {folder}
                </option>
              ))}
            </select>
          </div>
          {!r2Configured && (
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              Cloudflare R2 env vars pending in .env.local
            </span>
          )}
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            if (r2Configured && !queueStatus) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (r2Configured && !queueStatus && e.dataTransfer.files.length > 0) {
              uploadBatch(e.dataTransfer.files);
            }
          }}
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl py-8 px-4 transition-colors ${
            !r2Configured
              ? "border-neutral-200 bg-neutral-50/70 opacity-75 cursor-not-allowed"
              : isDragging
                ? "border-brand-500 bg-brand-50/50 cursor-pointer"
                : "border-neutral-200 hover:border-brand-400 bg-neutral-50/50 cursor-pointer"
          }`}
        >
          <Upload className="h-7 w-7 text-brand-500 mb-2" />
          <span className="text-sm font-bold text-neutral-900 text-center">
            Drag &amp; drop or click to select multiple photos or 360 videos
          </span>
          <span className="text-xs text-neutral-400 mt-1 text-center">
            Direct browser-to-Cloudflare R2 uploads (.jpg, .webp, .mp4, .webm)
          </span>
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            disabled={!r2Configured || queueStatus !== null}
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                uploadBatch(e.target.files);
              }
              e.target.value = "";
            }}
          />
        </label>

        {queueStatus && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-neutral-700">
              <span>
                Uploading {queueStatus.current} of {queueStatus.total}: {queueStatus.name}
              </span>
              <span>{queueStatus.percent}%</span>
            </div>
            <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
              <div
                className="h-full bg-brand-500 transition-all"
                style={{ width: `${queueStatus.percent}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FOLDERS.map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => setSelectedFolder(folder)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-colors ${
                selectedFolder === folder
                  ? "bg-brand-500 text-white"
                  : "bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {folder}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl border border-neutral-200 text-xs bg-white"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as "all" | "image" | "video")
            }
            className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold bg-white"
          >
            <option value="all">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
        </div>
      </div>

      {visibleAssets.length === 0 ? (
        <div className="p-10 bg-white rounded-2xl border border-neutral-200 text-center text-sm text-neutral-500">
          No assets match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-neutral-950">
                {asset.fileType === "video" ? (
                  <video
                    src={asset.originalUrl}
                    poster={asset.thumbnailUrl || undefined}
                    muted
                    playsInline
                    controls
                    preload="metadata"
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
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-neutral-950 truncate">
                      {asset.title}
                    </span>
                    {asset.fileType === "video" ? (
                      <Film className="h-4 w-4 text-brand-500 shrink-0" />
                    ) : (
                      <ImageIcon className="h-4 w-4 text-neutral-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    {asset.folder} &bull; {formatBytes(asset.fileSizeBytes)}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={() => handleCopy(asset.id, asset.originalUrl)}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-neutral-800 inline-flex items-center justify-center gap-1.5"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>

                  {canDelete &&
                    (confirmDeleteId === asset.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(asset.id)}
                          className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg border border-neutral-200 text-[11px]"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(asset.id)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                        title="Delete asset"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
