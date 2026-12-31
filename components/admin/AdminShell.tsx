"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck2,
  Images,
  FolderLock,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AdminRole } from "@/lib/auth/admin";

interface AdminShellProps {
  children: React.ReactNode;
  adminEmail: string;
  adminRole: AdminRole;
  adminName?: string | null;
  setupStatus: {
    databaseConfigured: boolean;
    supabaseConfigured: boolean;
    r2Configured: boolean;
    revalidateConfigured: boolean;
    publicSiteUrl: string;
  };
}

const NAV_ITEMS: {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: AdminRole[];
}[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard, roles: ["super_admin", "editor", "attendant"] },
  { label: "Bookings & Leads", href: "/bookings", icon: CalendarCheck2, roles: ["super_admin", "editor"] },
  { label: "Client Galleries", href: "/client-portals", icon: FolderLock, roles: ["super_admin", "editor", "attendant"] },
  { label: "Media & 360 R2", href: "/media", icon: Images, roles: ["super_admin", "editor", "attendant"] },
  { label: "Site Settings", href: "/settings", icon: Settings, roles: ["super_admin", "editor"] },
];

export function AdminShell({
  children,
  adminEmail,
  adminRole,
  adminName,
  setupStatus,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(adminRole)
  );

  const currentSectionTitle =
    visibleNavItems.find((item) => isActive(item.href))?.label ??
    "Operations Overview";

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if auth isn't configured
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-neutral-200/80">
      <div className="px-5 py-5 border-b border-neutral-100 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/Logo_2.png"
            alt="Click Click Booths"
            width={36}
            height={36}
            className="h-9 w-auto object-contain"
          />
          <div>
            <div className="text-sm font-extrabold tracking-tight text-neutral-950 leading-none">
              Click Click
            </div>
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-500 mt-1">
              Admin Portal
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? "bg-brand-50 text-brand-600 border border-brand-200/80 shadow-sm"
                  : "text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/80"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? "text-brand-500" : "text-neutral-400"}`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-3 border-t border-neutral-100 space-y-3">
        <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/70 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-700">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
              Infrastructure
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1 text-[10px] font-semibold text-center">
            <span
              className={`px-1 py-0.5 rounded ${
                setupStatus.databaseConfigured
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              DB
            </span>
            <span
              className={`px-1 py-0.5 rounded ${
                setupStatus.supabaseConfigured
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              Auth
            </span>
            <span
              className={`px-1 py-0.5 rounded ${
                setupStatus.r2Configured
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              R2
            </span>
            <span
              className={`px-1 py-0.5 rounded ${
                setupStatus.revalidateConfigured
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              Sync
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <div className="text-xs font-bold text-neutral-900 truncate">
              {adminName || adminEmail}
            </div>
            <div className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400">
              {adminRole.replace("_", " ")}
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-2 rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <a
          href={setupStatus.publicSiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-neutral-600 bg-neutral-100/70 hover:bg-neutral-100 transition-colors"
        >
          <span>View Live Website</span>
          <ExternalLink className="h-3.5 w-3.5 text-neutral-400" />
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-neutral-50">
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 lg:z-30">
        {SidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {SidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-neutral-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm font-bold text-neutral-900 truncate">
              {currentSectionTitle}
            </div>
            <span className="hidden md:inline-block text-xs font-medium text-neutral-400">
              &bull; admin.clickclickbooths.com
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-[11px] font-bold text-brand-600">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Admin Session Active
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
