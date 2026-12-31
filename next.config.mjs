/** @type {import('next').NextConfig} */
const remotePatterns = [
  {
    protocol: "https",
    hostname: "images.unsplash.com",
  },
  {
    protocol: "https",
    hostname: "static.wixstatic.com",
  },
];

for (const candidate of [
  process.env.R2_PUBLIC_URL,
  process.env.NEXT_PUBLIC_SUPABASE_URL,
]) {
  if (!candidate) continue;
  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname &&
      !parsed.hostname.includes("[")
    ) {
      remotePatterns.push({
        protocol: parsed.protocol.replace(":", ""),
        hostname: parsed.hostname,
      });
    }
  } catch {
    // Ignore invalid placeholder URLs during local setup
  }
}

const nextConfig = {
  images: {
    remotePatterns,
  },
};

export default nextConfig;
