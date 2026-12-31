import { eq, or, count } from "drizzle-orm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDb } from "@/lib/db";
import { adminUsers, auditLogs } from "@/lib/db/schema";
import { isDatabaseConfigured, isSupabaseConfigured } from "@/lib/env";

export type AdminRole = "super_admin" | "editor" | "attendant";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  fullName: string | null;
  role: AdminRole;
}

export type AdminAuthResult =
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; status: 401 | 403 | 503; error: string };

export async function requireAdminUser(
  allowedRoles: AdminRole[] = ["super_admin", "editor", "attendant"]
): Promise<AdminAuthResult> {
  if (!isSupabaseConfigured() || !isDatabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Supabase Auth and Database credentials are not configured yet.",
    };
  }

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const db = getDb();
  if (!db) {
    return { ok: false, status: 503, error: "Database connection unavailable." };
  }

  const normalizedEmail = user.email.toLowerCase();
  let [adminRow] = await db
    .select()
    .from(adminUsers)
    .where(or(eq(adminUsers.id, user.id), eq(adminUsers.email, normalizedEmail)))
    .limit(1);

  if (!adminRow && process.env.ADMIN_BOOTSTRAP_EMAIL) {
    const bootstrapEmail = process.env.ADMIN_BOOTSTRAP_EMAIL.trim().toLowerCase();
    if (bootstrapEmail === normalizedEmail) {
      const [{ value: existingCount }] = await db
        .select({ value: count() })
        .from(adminUsers);
      if (existingCount === 0) {
        const [inserted] = await db
          .insert(adminUsers)
          .values({
            id: user.id,
            email: normalizedEmail,
            fullName:
              (user.user_metadata?.full_name as string | undefined) || "Owner",
            role: "super_admin",
            isActive: true,
          })
          .onConflictDoNothing()
          .returning();
        adminRow = inserted;
      }
    }
  }

  if (!adminRow || !adminRow.isActive) {
    return {
      ok: false,
      status: 403,
      error: "Your account does not have active Admin access.",
    };
  }

  if (!allowedRoles.includes(adminRow.role)) {
    return {
      ok: false,
      status: 403,
      error: "Insufficient permissions for this action.",
    };
  }

  return {
    ok: true,
    admin: {
      id: adminRow.id,
      email: adminRow.email,
      fullName: adminRow.fullName,
      role: adminRow.role,
    },
  };
}

export async function recordAuditLog(params: {
  admin: AuthenticatedAdmin;
  action: "CREATE" | "UPDATE" | "DELETE" | "REORDER" | "PUBLISH";
  entityType: string;
  entityId: string;
  diffSummary?: Record<string, unknown>;
}) {
  const db = getDb();
  if (!db) return;

  await db.insert(auditLogs).values({
    actorId: params.admin.id,
    actorEmail: params.admin.email,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    diffSummary: params.diffSummary ?? null,
  });
}
