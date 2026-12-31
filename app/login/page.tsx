import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getSetupStatus } from "@/lib/env";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function AdminLoginPage() {
  const status = getSetupStatus();

  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50" />}>
      <AdminLoginForm
        supabaseConfigured={status.supabaseConfigured}
        databaseConfigured={status.databaseConfigured}
        r2Configured={status.r2Configured}
      />
    </Suspense>
  );
}
