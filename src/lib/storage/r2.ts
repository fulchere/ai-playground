import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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

function normalizeKey(key: string): string {
  return key.replace(/^\//, "");
}

export function publicUrl(key: string): string {
  const base = process.env.R2_PUBLIC_BASE_URL!.trim().replace(/\/$/, "");
  return `${base}/${normalizeKey(key)}`;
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
      Key: normalizeKey(key),
      Body: body,
      ContentType: contentType,
      ContentDisposition: options?.contentDisposition,
      CacheControl: options?.cacheControl ?? IMMUTABLE_CACHE,
    }),
  );

  return publicUrl(key);
}

export async function streamToR2(
  key: string,
  body: ReadableStream<Uint8Array>,
  contentType: string,
  options?: {
    contentDisposition?: string;
    cacheControl?: string;
  },
): Promise<{ url: string; bytes: number }> {
  if (!isR2Configured()) {
    throw new Error("R2 not configured");
  }

  const nodeStream = Readable.fromWeb(
    body as import("stream/web").ReadableStream,
  );
  const client = getClient();
  let bytes = 0;

  nodeStream.on("data", (chunk: Buffer) => {
    bytes += chunk.length;
  });

  const upload = new Upload({
    client,
    params: {
      Bucket: process.env.R2_BUCKET!.trim(),
      Key: normalizeKey(key),
      Body: nodeStream,
      ContentType: contentType,
      ContentDisposition: options?.contentDisposition,
      CacheControl: options?.cacheControl ?? IMMUTABLE_CACHE,
    },
  });

  await upload.done();
  return { url: publicUrl(key), bytes };
}

/** Stream upload while computing SHA-256 for content-addressed keys. */
export async function streamToR2WithHash(
  body: ReadableStream<Uint8Array>,
  contentType: string,
  keyForHash: (hash: string) => string,
  options?: {
    contentDisposition?: (hash: string) => string;
    cacheControl?: string;
  },
): Promise<{ url: string; bytes: number; contentHash: string; r2Key: string }> {
  if (!isR2Configured()) {
    throw new Error("R2 not configured");
  }

  const hash = createHash("sha256");
  const chunks: Buffer[] = [];
  const reader = body.getReader();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      hash.update(value);
      chunks.push(Buffer.from(value));
    }
  }

  const contentHash = hash.digest("hex").slice(0, 16);
  const r2Key = keyForHash(contentHash);
  const buf = Buffer.concat(chunks);

  const url = await putObject(r2Key, buf, contentType, {
    contentDisposition: options?.contentDisposition?.(contentHash),
    cacheControl: options?.cacheControl,
  });

  return { url, bytes: buf.length, contentHash, r2Key };
}

export async function presignedGetUrl(
  key: string,
  options?: {
    expiresIn?: number;
    contentDisposition?: string;
    contentType?: string;
  },
): Promise<string> {
  if (!isR2Configured()) {
    throw new Error("R2 not configured");
  }

  const client = getClient();
  const command = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET!.trim(),
    Key: normalizeKey(key),
    ResponseContentDisposition: options?.contentDisposition,
    ResponseContentType: options?.contentType,
  });

  return getSignedUrl(client, command, {
    expiresIn: options?.expiresIn ?? 60,
  });
}

export function contentHashFromBuffer(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex").slice(0, 16);
}

export function pdfR2Key(tenant: string, contentHash: string): string {
  return `pdfs/${tenant}/${contentHash}.pdf`;
}

export async function deleteObject(key: string): Promise<void> {
  if (!isR2Configured()) return;
  const client = getClient();
  await client.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET!.trim(),
      Key: normalizeKey(key),
    }),
  );
}

/** Delete all objects under a prefix. Idempotent; paginates ListObjectsV2. */
export async function deletePrefix(prefix: string): Promise<number> {
  if (!isR2Configured()) return 0;
  const client = getClient();
  const bucket = process.env.R2_BUCKET!.trim();
  const normalized = normalizeKey(prefix).replace(/\/$/, "");
  let deleted = 0;
  let token: string | undefined;

  do {
    const listed = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: `${normalized}/`,
        ContinuationToken: token,
        MaxKeys: 1000,
      }),
    );
    const keys = (listed.Contents ?? [])
      .map((o) => o.Key)
      .filter((k): k is string => Boolean(k));

    for (const key of keys) {
      await client.send(
        new DeleteObjectCommand({ Bucket: bucket, Key: key }),
      );
      deleted++;
    }
    token = listed.IsTruncated ? listed.NextContinuationToken : undefined;
  } while (token);

  return deleted;
}
