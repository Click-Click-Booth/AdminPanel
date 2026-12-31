export function isValidConfiguredUrl(value?: string): value is string {
  if (!value) return false;
  if (value.includes("[PROJECT-REF]") || value.includes("your-")) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url &&
      !url.includes("[PROJECT-REF]") &&
      !url.includes("[PASSWORD]") &&
      (url.startsWith("postgres://") || url.startsWith("postgresql://"))
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    isValidConfiguredUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes("your-")
  );
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      !process.env.R2_ACCOUNT_ID.includes("your-")
  );
}

export function isRevalidateConfigured(): boolean {
  return Boolean(
    isValidConfiguredUrl(process.env.PUBLIC_SITE_URL) &&
      process.env.REVALIDATE_SECRET &&
      !process.env.REVALIDATE_SECRET.includes("your-")
  );
}

export function getSetupStatus() {
  return {
    databaseConfigured: isDatabaseConfigured(),
    supabaseConfigured: isSupabaseConfigured(),
    r2Configured: isR2Configured(),
    revalidateConfigured: isRevalidateConfigured(),
    publicSiteUrl: process.env.PUBLIC_SITE_URL || "https://www.clickclickbooths.com",
  };
}
