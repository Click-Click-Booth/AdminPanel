"use client";

import React, { useState } from "react";
import { LogOut, ShieldAlert } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AdminAccessDenied({ message }: { message: string }) {
  const [signingOut, setSigningOut] = useState(false);

  const handleSwitchAccount = async () => {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if client config is missing
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-neutral-50">
      <div className="max-w-md w-full bg-white rounded-3xl border border-red-200 p-7 text-center space-y-4 shadow-sm">
        <div className="h-12 w-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-lg font-extrabold text-neutral-950">Access Denied</h1>
          <p className="text-sm text-neutral-600 leading-relaxed">{message}</p>
        </div>
        <button
          type="button"
          onClick={handleSwitchAccount}
          disabled={signingOut}
          className="w-full py-3 px-4 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{signingOut ? "Signing Out..." : "Sign Out & Switch Account"}</span>
        </button>
      </div>
    </div>
  );
}
