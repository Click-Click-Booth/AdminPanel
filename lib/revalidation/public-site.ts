import { isRevalidateConfigured } from "@/lib/env";

export async function revalidatePublicSite(params: {
  paths?: string[];
  tags?: string[];
}): Promise<void> {
  if (!isRevalidateConfigured()) return;

  const baseUrl = process.env.PUBLIC_SITE_URL!.replace(/\/+$/, "");
  const secret = process.env.REVALIDATE_SECRET!;

  try {
    await fetch(`${baseUrl}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({
        paths: params.paths ?? [],
        tags: params.tags ?? [],
      }),
    });
  } catch (err) {
    console.error("Failed to notify public site revalidation webhook:", err);
  }
}
