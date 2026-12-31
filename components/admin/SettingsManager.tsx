"use client";

import React, { useState } from "react";
import { Save, Shield, Clock, Plus, Trash2, AlertCircle } from "lucide-react";

interface SettingsInitial {
  businessName: string;
  tagline: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  clientPortalUrl: string;
  clientPortalLabel: string;
  defaultDepositAmount: number;
  galleryTurnaroundText: string;
  insuranceCoverageText: string;
  googleReviewsUrl: string;
  tunnelEnabled: boolean;
  tunnelDurationMs: number;
}

interface TeamRow {
  id: string;
  email: string;
  fullName: string | null;
  role: string;
  isActive: boolean;
}

export function SettingsManager({
  initial,
  team: initialTeam,
  logs,
  isSuperAdmin,
}: {
  initial: SettingsInitial;
  team: TeamRow[];
  logs: {
    id: string;
    actorEmail: string | null;
    action: string;
    entityType: string;
    createdAt: string;
  }[];
  isSuperAdmin: boolean;
}) {
  const [form, setForm] = useState<SettingsInitial>(initial);
  const [team, setTeam] = useState<TeamRow[]>(initialTeam);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"super_admin" | "editor" | "attendant">("editor");
  const [addingMember, setAddingMember] = useState(false);
  const [teamError, setTeamError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to save settings.");
        return;
      }
      setMessage("Settings saved and public cache revalidated.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamError("");
    setAddingMember(true);
    try {
      const res = await fetch("/api/settings/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newEmail,
          fullName: newName || null,
          role: newRole,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setTeamError(data.error || "Unable to add team member.");
        return;
      }
      setTeam((prev) => [data.member, ...prev]);
      setNewEmail("");
      setNewName("");
      setNewRole("editor");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRoleChange = async (id: string, role: string) => {
    setTeamError("");
    const res = await fetch("/api/settings/team", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setTeamError(data.error || "Unable to update role.");
      return;
    }
    setTeam((prev) => prev.map((m) => (m.id === id ? data.member : m)));
  };

  const handleRemoveMember = async (id: string) => {
    setTeamError("");
    const res = await fetch(`/api/settings/team?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setTeamError(data.error || "Unable to remove team member.");
      return;
    }
    setTeam((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
          Site Settings &amp; Access
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Configure global business info, Client Portal links, 3D Hero Tunnel controls, and team roles.
        </p>
      </div>

      {!isSuperAdmin && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs font-semibold text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            You are signed in as an Editor. Only Super Admins can modify global settings or team access.
          </span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-neutral-200/80 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Business Name
            </label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Business Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Studio Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Client Portal Link
            </label>
            <input
              type="text"
              value={form.clientPortalUrl}
              onChange={(e) => setForm({ ...form, clientPortalUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Client Portal Button Label
            </label>
            <input
              type="text"
              value={form.clientPortalLabel}
              onChange={(e) => setForm({ ...form, clientPortalLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Default Deposit ($)
            </label>
            <input
              type="number"
              value={form.defaultDepositAmount}
              onChange={(e) =>
                setForm({ ...form, defaultDepositAmount: Number(e.target.value) || 0 })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Business Hours
            </label>
            <input
              type="text"
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Gallery Turnaround Label
            </label>
            <input
              type="text"
              value={form.galleryTurnaroundText}
              onChange={(e) =>
                setForm({ ...form, galleryTurnaroundText: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Insurance COI Text
            </label>
            <input
              type="text"
              value={form.insuranceCoverageText}
              onChange={(e) =>
                setForm({ ...form, insuranceCoverageText: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Google Reviews URL
            </label>
            <input
              type="url"
              value={form.googleReviewsUrl}
              onChange={(e) => setForm({ ...form, googleReviewsUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Business Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-brand-50/70 border border-brand-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-extrabold text-neutral-950">
              3D WebGL Opening Image Tunnel
            </div>
            <div className="text-xs text-neutral-600">
              Control the 28-image landing tunnel animation before the hero video plays.
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-800">
              <input
                type="checkbox"
                checked={form.tunnelEnabled}
                onChange={(e) => setForm({ ...form, tunnelEnabled: e.target.checked })}
                className="h-4 w-4 accent-brand-500"
              />
              <span>Enabled</span>
            </label>
            <input
              type="number"
              min={500}
              max={10000}
              step={100}
              value={form.tunnelDurationMs}
              onChange={(e) =>
                setForm({ ...form, tunnelDurationMs: Number(e.target.value) || 2600 })
              }
              className="w-24 px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold bg-white"
              title="Duration in ms"
            />
          </div>
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={saving || !isSuperAdmin}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full pink-gradient-button text-white text-xs font-bold uppercase tracking-wider shadow-md disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : "Save Global Settings"}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-neutral-950">
            <Shield className="h-4 w-4 text-brand-500" />
            <span>Admin Team ({team.length})</span>
          </div>

          {isSuperAdmin && (
            <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="email"
                required
                placeholder="staff@clickclickbooths.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="sm:col-span-5 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
              />
              <input
                type="text"
                placeholder="Full Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="sm:col-span-3 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
              />
              <select
                value={newRole}
                onChange={(e) =>
                  setNewRole(e.target.value as "super_admin" | "editor" | "attendant")
                }
                className="sm:col-span-2 px-2 py-2 rounded-xl border border-neutral-200 text-xs bg-white font-semibold"
              >
                <option value="super_admin">Super Admin</option>
                <option value="editor">Editor</option>
                <option value="attendant">Attendant</option>
              </select>
              <button
                type="submit"
                disabled={addingMember}
                className="sm:col-span-2 py-2 px-2 rounded-xl bg-neutral-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>
          )}

          {teamError && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {teamError}
            </div>
          )}

          <div className="divide-y divide-neutral-100">
            {team.map((member) => (
              <div
                key={member.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-bold text-neutral-900">
                    {member.fullName || member.email}
                  </div>
                  <div className="text-neutral-500">{member.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  {isSuperAdmin ? (
                    <>
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                        className="px-2 py-1 rounded-lg border border-neutral-200 text-[11px] font-bold bg-neutral-50"
                      >
                        <option value="super_admin">Super Admin</option>
                        <option value="editor">Editor</option>
                        <option value="attendant">Attendant</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.id)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                        title="Remove member"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 font-bold uppercase tracking-wider text-[10px]">
                      {member.role.replace("_", " ")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-neutral-950">
            <Clock className="h-4 w-4 text-neutral-400" />
            <span>Audit Log</span>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="text-xs text-neutral-400 py-6 text-center">
                No audit entries recorded yet.
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="text-xs border-l-2 border-brand-200 pl-3 py-0.5">
                  <span className="font-bold text-neutral-900">
                    {log.action} {log.entityType}
                  </span>{" "}
                  <span className="text-neutral-500">
                    by {log.actorEmail || "Admin"} &bull;{" "}
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
