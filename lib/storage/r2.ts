import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isR2Configured } from "@/lib/env";

function getR2Client(): S3Client {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 environment variables are not configured.");
  }
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export function buildR2PublicUrl(storageKey: string): string {
  const base = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");
  if (!base || base.includes("your-")) {
    return `/${storageKey}`;
  }
  return `${base}/${storageKey.replace(/^\/+/, "")}`;
}

export async function createPresignedR2UploadUrl(params: {
  storageKey: string;
  contentType: string;
  expiresInSeconds?: number;
}) {
  const client = getR2Client();
  const bucket = process.env.R2_BUCKET_NAME!;
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: params.storageKey,
    ContentType: params.contentType,
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: params.expiresInSeconds ?? 900,
  });

  return {
    uploadUrl,
    storageKey: params.storageKey,
    publicUrl: buildR2PublicUrl(params.storageKey),
  };
}

export async function deleteR2Object(storageKey: string): Promise<void> {
  if (!isR2Configured()) return;
  const client = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: storageKey,
    })
  );
}
