import { redirect } from "next/navigation";
import {
  requireAdminUser,
  type AdminRole,
  type AuthenticatedAdmin,
} from "@/lib/auth/admin";
import { getSetupStatus } from "@/lib/env";

export async function requireAdminPageAccess(
  allowedRoles: AdminRole[] = ["super_admin", "editor", "attendant"]
): Promise<
  | {
      admin: AuthenticatedAdmin;
      setupStatus: ReturnType<typeof getSetupStatus>;
    }
  | { deniedError: string }
> {
  const auth = await requireAdminUser(allowedRoles);
  if (!auth.ok) {
    if (auth.status === 403) {
      return { deniedError: auth.error };
    }
    redirect("/login");
  }

  return {
    admin: auth.admin,
    setupStatus: getSetupStatus(),
  };
}
