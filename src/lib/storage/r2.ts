import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID?.trim() &&
      process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.R2_BUCKET?.trim() &&
      process.env.R2_PUBLIC_BASE_URL?.trim(),
  );
}

function getClient(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID!.trim();
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(),
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim(),
    },
  });
}

export function publicUrl(key: string): string {
  const base = process.env.R2_PUBLIC_BASE_URL!.trim().replace(/\/$/, "");
  return `${base}/${key.replace(/^\//, "")}`;
}

export async function putObject(
  key: string,
  body: Buffer | Uint8Array,
  contentType: string,
  options?: {
    contentDisposition?: string;
    cacheControl?: string;
  },
): Promise<string> {
  if (!isR2Configured()) {
    throw new Error("R2 not configured");
  }

  const client = getClient();
  await client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET!.trim(),
      Key: key.replace(/^\//, ""),
      Body: body,
      ContentType: contentType,
      ContentDisposition: options?.contentDisposition,
      CacheControl: options?.cacheControl ?? IMMUTABLE_CACHE,
    }),
  );

  return publicUrl(key);
}
