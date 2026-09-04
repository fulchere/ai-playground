import type { CustodyEntry } from "@/lib/evidence/custody";
import type {
  EvidenceArtifactMeta,
  EvidenceManifest,
  EvidencePackRecord,
  EvidencePackStatus,
  EvidencePackType,
} from "@/lib/evidence/types";
import type { AepRetentionDays } from "@/lib/evidence/constants";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isR2Configured } from "@/lib/storage/r2";

const memoryPacks = new Map<string, EvidencePackRecord>();
const memoryArtifacts = new Map<string, EvidenceArtifactMeta[]>();
const memoryCustody = new Map<string, CustodyEntry[]>();
const memoryFiles = new Map<string, Buffer>();

type PackRow = {
  id: string;
  user_id: string | null;
  status: EvidencePackStatus;
  pack_type: EvidencePackType;
  url: string;
  final_url: string | null;
  retention_days: number;
  retained_until: string | null;
  credits_charged: number;
  pack_root_sha256: string | null;
  manifest: EvidenceManifest | null;
  metadata: Record<string, unknown>;
  error: string | null;
  webhook_url: string | null;
  r2_prefix: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
};

function rowToRecord(row: PackRow): EvidencePackRecord {
  return {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    packType: row.pack_type,
    url: row.url,
    finalUrl: row.final_url,
    retentionDays: row.retention_days as AepRetentionDays,
    retainedUntil: row.retained_until,
    creditsCharged: Number(row.credits_charged),
    packRootSha256: row.pack_root_sha256,
    manifest: row.manifest,
    metadata: row.metadata ?? {},
    error: row.error,
    webhookUrl: row.webhook_url,
    r2Prefix: row.r2_prefix,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  };
}

export function memoryGetPack(id: string): EvidencePackRecord | undefined {
  return memoryPacks.get(id);
}

export function memorySetFile(key: string, buf: Buffer): void {
  memoryFiles.set(key, buf);
}

export function memoryGetFile(key: string): Buffer | undefined {
  return memoryFiles.get(key);
}

export async function upsertEvidencePack(
  record: EvidencePackRecord,
): Promise<void> {
  memoryPacks.set(record.id, record);
  if (!isSupabaseServiceConfigured()) return;

  const supabase = createServiceClient();
  const { error } = await supabase.from("evidence_packs").upsert({
    id: record.id,
    user_id: record.userId,
    status: record.status,
    pack_type: record.packType,
    url: record.url,
    final_url: record.finalUrl,
    retention_days: record.retentionDays,
    retained_until: record.retainedUntil,
    credits_charged: record.creditsCharged,
    pack_root_sha256: record.packRootSha256,
    manifest: record.manifest,
    metadata: record.metadata,
    error: record.error,
    webhook_url: record.webhookUrl,
    r2_prefix: record.r2Prefix,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
    completed_at: record.completedAt,
  });
  if (error) {
    console.error("[evidence] upsert failed", error.message);
  }
}

export async function updateEvidencePack(
  id: string,
  patch: Partial<{
    status: EvidencePackStatus;
    finalUrl: string | null;
    packRootSha256: string | null;
    manifest: EvidenceManifest | null;
    error: string | null;
    r2Prefix: string | null;
    retainedUntil: string | null;
    completedAt: string | null;
  }>,
): Promise<void> {
  const existing = memoryPacks.get(id);
  if (existing) {
    const next: EvidencePackRecord = {
      ...existing,
      status: patch.status ?? existing.status,
      finalUrl: patch.finalUrl !== undefined ? patch.finalUrl : existing.finalUrl,
      packRootSha256:
        patch.packRootSha256 !== undefined
          ? patch.packRootSha256
          : existing.packRootSha256,
      manifest: patch.manifest !== undefined ? patch.manifest : existing.manifest,
      error: patch.error !== undefined ? patch.error : existing.error,
      r2Prefix: patch.r2Prefix !== undefined ? patch.r2Prefix : existing.r2Prefix,
      retainedUntil:
        patch.retainedUntil !== undefined
          ? patch.retainedUntil
          : existing.retainedUntil,
      completedAt:
        patch.completedAt !== undefined ? patch.completedAt : existing.completedAt,
      updatedAt: new Date().toISOString(),
    };
    memoryPacks.set(id, next);
  }

  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  const row: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.finalUrl !== undefined) row.final_url = patch.finalUrl;
  if (patch.packRootSha256 !== undefined) {
    row.pack_root_sha256 = patch.packRootSha256;
  }
  if (patch.manifest !== undefined) row.manifest = patch.manifest;
  if (patch.error !== undefined) row.error = patch.error;
  if (patch.r2Prefix !== undefined) row.r2_prefix = patch.r2Prefix;
  if (patch.retainedUntil !== undefined) row.retained_until = patch.retainedUntil;
  if (patch.completedAt !== undefined) row.completed_at = patch.completedAt;

  const { error } = await supabase.from("evidence_packs").update(row).eq("id", id);
  if (error) console.error("[evidence] update failed", error.message);
}

export async function getEvidencePack(
  id: string,
): Promise<EvidencePackRecord | null> {
  if (memoryPacks.has(id)) return memoryPacks.get(id)!;
  if (!isSupabaseServiceConfigured()) return null;

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("evidence_packs")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const record = rowToRecord(data as PackRow);
  memoryPacks.set(id, record);
  return record;
}

export async function persistArtifactRow(opts: {
  packId: string;
  name: string;
  role: string;
  sha256: string;
  bytes: number;
  mediaType: string;
  r2Key: string;
}): Promise<void> {
  const meta: EvidenceArtifactMeta = {
    name: opts.name,
    role: opts.role as EvidenceArtifactMeta["role"],
    sha256: opts.sha256,
    bytes: opts.bytes,
    media_type: opts.mediaType,
  };
  const list = memoryArtifacts.get(opts.packId) ?? [];
  list.push(meta);
  memoryArtifacts.set(opts.packId, list);

  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.from("evidence_artifacts").upsert(
    {
      pack_id: opts.packId,
      name: opts.name,
      role: opts.role,
      sha256: opts.sha256,
      bytes: opts.bytes,
      media_type: opts.mediaType,
      r2_key: opts.r2Key,
    },
    { onConflict: "pack_id,name" },
  );
}

export async function persistCustody(
  packId: string,
  entry: CustodyEntry,
): Promise<void> {
  const list = memoryCustody.get(packId) ?? [];
  list.push(entry);
  memoryCustody.set(packId, list);

  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.from("evidence_custody_events").insert({
    pack_id: packId,
    at: entry.at,
    actor: entry.actor,
    action: entry.action,
    detail: entry.detail,
    prev_hash: entry.prev_hash,
    entry_hash: entry.entry_hash,
  });
}

function r2Client(): S3Client {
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

export async function presignEvidenceKey(
  key: string,
  expiresIn = 3600,
): Promise<string | null> {
  if (!isR2Configured()) return null;
  const client = r2Client();
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: process.env.R2_BUCKET!.trim(),
      Key: key.replace(/^\//, ""),
    }),
    { expiresIn },
  );
}

export async function readEvidenceObject(
  key: string,
): Promise<Buffer | null> {
  const mem = memoryFiles.get(key);
  if (mem) return mem;
  if (!isR2Configured()) return null;

  const client = r2Client();
  try {
    const out = await client.send(
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET!.trim(),
        Key: key.replace(/^\//, ""),
      }),
    );
    if (!out.Body) return null;
    const bytes = await out.Body.transformToByteArray();
    return Buffer.from(bytes);
  } catch {
    return null;
  }
}
