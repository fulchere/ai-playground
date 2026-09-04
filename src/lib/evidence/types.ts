import type { AepRetentionDays } from "@/lib/evidence/constants";

export type EvidencePackType = "standard" | "map";
export type EvidencePackStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export type EvidenceArtifactRole =
  | "screenshot"
  | "pdf"
  | "dom"
  | "headers"
  | "tls"
  | "manifest"
  | "signature"
  | "tsr"
  | "ots"
  | "certificate"
  | "verify"
  | "disclaimer";

export type EvidenceArtifactMeta = {
  name: string;
  role: EvidenceArtifactRole;
  sha256: string;
  bytes: number;
  media_type: string;
};

export type EvidenceMapMetadata = {
  map_price_cents?: number;
  observed_price_cents?: number;
  sku?: string;
  case_id?: string;
};

export type EvidenceCreateInput = {
  url: string;
  pack_type?: EvidencePackType;
  viewport?: { width: number; height: number };
  full_page?: boolean;
  retention_days?: AepRetentionDays;
  metadata?: EvidenceMapMetadata & Record<string, unknown>;
  webhook_url?: string;
};

export type EvidenceManifest = {
  pack_id: string;
  schema_version: string;
  pack_root_sha256: string;
  created_at: string;
  tool: { name: string; version: string; git_sha: string | null };
  request: {
    url: string;
    final_url: string;
    redirect_chain: string[];
    viewport: { width: number; height: number };
    user_agent: string;
    proxy_region: null;
  };
  environment: {
    chromium_version: string | null;
    ntp: { ok: boolean; offset_ms: number };
    egress_ip: string | null;
  };
  artifacts: EvidenceArtifactMeta[];
  metadata: {
    case_id: string | null;
    pack_type: EvidencePackType;
    map: {
      map_price_cents: number | null;
      observed_price_cents: number | null;
      sku: string | null;
    } | null;
  };
  signing: {
    alg: "Ed25519";
    key_id: string;
    signature: string;
  };
  timestamps: {
    capture_started_at: string;
    capture_completed_at: string;
    rfc3161: {
      tsa: string;
      tsa_url: string;
      token_file: string;
      gen_time: string | null;
    };
    opentimestamps: {
      file: string;
      status: "pending" | "complete" | "skipped";
    };
  };
  custody: Array<{
    at: string;
    actor: string;
    action: string;
    detail: string | null;
    prev_hash: string | null;
    entry_hash: string;
  }>;
  disclaimer: string;
};

export type EvidencePackRecord = {
  id: string;
  userId: string | null;
  status: EvidencePackStatus;
  packType: EvidencePackType;
  url: string;
  finalUrl: string | null;
  retentionDays: AepRetentionDays;
  retainedUntil: string | null;
  creditsCharged: number;
  packRootSha256: string | null;
  manifest: EvidenceManifest | null;
  metadata: Record<string, unknown>;
  error: string | null;
  webhookUrl: string | null;
  r2Prefix: string | null;
  binariesPurgedAt: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};
