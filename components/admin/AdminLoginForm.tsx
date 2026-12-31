"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
  databaseConfigured: boolean;
  r2Configured: boolean;
}

export function AdminLoginForm({
  supabaseConfigured,
  databaseConfigured,
  r2Configured,
}: AdminLoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!supabaseConfigured) {
      setError(
        "Supabase Auth credentials are not configured in .env.local yet."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const nextParam = searchParams.get("next");
      const target =
        nextParam && nextParam.startsWith("/") ? nextParam : "/";

      router.push(target);
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const allReady = supabaseConfigured && databaseConfigured;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-b from-[#FFF5F8] via-white to-neutral-50">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Image
            src="/Logo_2.png"
            alt="Click Click Booths"
            width={64}
            height={64}
            priority
            className="h-14 w-auto mx-auto object-contain"
          />
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-600">
              <Lock className="h-3 w-3" />
              admin.clickclickbooths.com
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 mt-3">
              Admin Portal Sign In
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Manage bookings, client galleries, 360 videos, and site content.
            </p>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/90 shadow-xl shadow-brand-500/5 space-y-5">
          {!allReady && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs text-amber-900">
              <div className="font-bold flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                Waiting for Cloud Credentials (.env.local)
              </div>
              <p className="text-[11px] leading-relaxed text-amber-800">
                Add Junior&apos;s Supabase &amp; Cloudflare keys to{" "}
                <code className="font-mono font-semibold">.env.local</code> and run{" "}
                <code className="font-mono font-semibold">
                  npm run db:push &amp;&amp; npm run db:seed
                </code>{" "}
                to activate login.
              </p>
              <div className="pt-1 space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      databaseConfigured ? "text-emerald-600" : "text-neutral-400"
                    }`}
                  />
                  <span>
                    PostgreSQL (<code className="font-mono">DATABASE_URL</code>):{" "}
                    {databaseConfigured ? "Connected" : "Pending"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      supabaseConfigured ? "text-emerald-600" : "text-neutral-400"
                    }`}
                  />
                  <span>
                    Supabase Auth: {supabaseConfigured ? "Connected" : "Pending"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      r2Configured ? "text-emerald-600" : "text-neutral-400"
                    }`}
                  />
                  <span>
                    Cloudflare R2 Storage:{" "}
                    {r2Configured ? "Connected" : "Optional / Pending"}
                  </span>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="info@clickclickbooths.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-neutral-200 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !allReady}
              className="w-full py-3.5 rounded-full pink-gradient-button text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-brand-500/30 disabled:opacity-50"
            >
              <span>{loading ? "Signing In..." : "Sign In to Admin"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
