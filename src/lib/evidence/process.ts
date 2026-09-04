import { after } from "next/server";
import {
  AEP_CREDIT_WEIGHT,
  AEP_DEFAULT_RETENTION,
  AEP_DISCLAIMER,
  AEP_SCHEMA_VERSION,
  AEP_TOOL_NAME,
  type AepRetentionDays,
} from "@/lib/evidence/constants";
import { captureEvidenceUrl } from "@/lib/evidence/capture";
import { buildCertificatePdf } from "@/lib/evidence/certificate";
import { appendCustody } from "@/lib/evidence/custody";
import { canonicalize, sha256Hex } from "@/lib/evidence/hash";
import { signPackRoot } from "@/lib/evidence/keys";
import { checkClockSkew } from "@/lib/evidence/ntp";
import { stampOpenTimestamps } from "@/lib/evidence/ots";
import { imprintFromHex, timestampSha256, verifyHintOpenssl } from "@/lib/evidence/tsa";
import type {
  EvidenceArtifactMeta,
  EvidenceCreateInput,
  EvidenceManifest,
  EvidencePackRecord,
  EvidencePackType,
} from "@/lib/evidence/types";
import { buildEvidenceZip } from "@/lib/evidence/zip";
import {
  getEvidencePack,
  memoryGetPack,
  memorySetFile,
  persistArtifactRow,
  persistCustody,
  updateEvidencePack,
  upsertEvidencePack,
} from "@/lib/evidence/store";
import { isR2Configured, putObject } from "@/lib/storage/r2";

function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    process.env.FORGEKIT_URL?.replace(/\/$/, "") ||
    "https://useforgekit.dev"
  );
}

function newPackId(): string {
  return `aep_${crypto.randomUUID().replace(/-/g, "")}`;
}

function retentionUntil(days: AepRetentionDays): string {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}

function toolVersion(): string {
  return process.env.npm_package_version || "0.1.0";
}

/** Build unsigned manifest body (no signing/timestamps/custody) for root hash. */
function unsignedManifestCore(input: {
  pack_id: string;
  created_at: string;
  url: string;
  final_url: string;
  redirect_chain: string[];
  viewport: { width: number; height: number };
  user_agent: string;
  chromium_version: string | null;
  ntp: { ok: boolean; offset_ms: number };
  egress_ip: string | null;
  artifacts: EvidenceArtifactMeta[];
  pack_type: EvidencePackType;
  metadata: EvidenceCreateInput["metadata"];
  capture_started_at: string;
  capture_completed_at: string;
}): Record<string, unknown> {
  const mapMeta = input.metadata;
  return {
    pack_id: input.pack_id,
    schema_version: AEP_SCHEMA_VERSION,
    created_at: input.created_at,
    tool: {
      name: AEP_TOOL_NAME,
      version: toolVersion(),
      git_sha: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
    },
    request: {
      url: input.url,
      final_url: input.final_url,
      redirect_chain: input.redirect_chain,
      viewport: input.viewport,
      user_agent: input.user_agent,
      proxy_region: null,
    },
    environment: {
      chromium_version: input.chromium_version,
      ntp: input.ntp,
      egress_ip: input.egress_ip,
    },
    artifacts: input.artifacts,
    metadata: {
      case_id: (mapMeta?.case_id as string | undefined) ?? null,
      pack_type: input.pack_type,
      map:
        input.pack_type === "map"
          ? {
              map_price_cents: mapMeta?.map_price_cents ?? null,
              observed_price_cents: mapMeta?.observed_price_cents ?? null,
              sku: (mapMeta?.sku as string | undefined) ?? null,
            }
          : null,
    },
    timestamps: {
      capture_started_at: input.capture_started_at,
      capture_completed_at: input.capture_completed_at,
    },
    disclaimer: AEP_DISCLAIMER,
  };
}

async function putEvidenceObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  memorySetFile(key, body);
  if (!isR2Configured()) return;
  await putObject(key, body, contentType, {
    cacheControl: "private, max-age=31536000",
  });
}

async function processEvidencePack(packId: string): Promise<void> {
  const pack = (await getEvidencePack(packId)) ?? memoryGetPack(packId);
  if (!pack) return;

  await updateEvidencePack(packId, { status: "processing" });

  try {
    const ntp = await checkClockSkew();
    if (!ntp.ok) {
      throw new Error(
        `Clock skew too large (${ntp.offset_ms}ms). Refusing to attest.`,
      );
    }

    const viewport = {
      width: Number(pack.metadata._viewport_w) || 1440,
      height: Number(pack.metadata._viewport_h) || 900,
    };
    const fullPage = pack.metadata._full_page !== false;

    let custody = appendCustody([], {
      actor: "system",
      action: "created",
      detail: "capture job started",
    });

    const capture = await captureEvidenceUrl({
      url: pack.url,
      viewport,
      fullPage,
    });

    custody = appendCustody(custody, {
      actor: "system",
      action: "captured",
      detail: "screenshot+pdf+dom+headers+tls",
    });

    const artifactBuffers: Record<string, Buffer> = {
      "screenshot.png": capture.screenshot,
      "capture.pdf": capture.pdf,
      "dom.html": Buffer.from(capture.html, "utf8"),
      "headers.json": Buffer.from(capture.headersJson, "utf8"),
      "tls.json": Buffer.from(capture.tlsJson, "utf8"),
    };

    const artifactMetas: EvidenceArtifactMeta[] = Object.entries(
      artifactBuffers,
    ).map(([name, buf]) => {
      const role =
        name === "screenshot.png"
          ? "screenshot"
          : name === "capture.pdf"
            ? "pdf"
            : name === "dom.html"
              ? "dom"
              : name === "headers.json"
                ? "headers"
                : "tls";
      const media =
        name.endsWith(".png")
          ? "image/png"
          : name.endsWith(".pdf")
            ? "application/pdf"
            : name.endsWith(".html")
              ? "text/html"
              : "application/json";
      return {
        name,
        role,
        sha256: sha256Hex(buf),
        bytes: buf.length,
        media_type: media,
      };
    });

    custody = appendCustody(custody, {
      actor: "system",
      action: "hashed",
      detail: "all capture artifacts",
    });

    const createdAt = pack.createdAt;
    const core = unsignedManifestCore({
      pack_id: packId,
      created_at: createdAt,
      url: pack.url,
      final_url: capture.finalUrl,
      redirect_chain: capture.redirectChain,
      viewport,
      user_agent: capture.userAgent,
      chromium_version: capture.chromiumVersion,
      ntp,
      egress_ip: capture.egressIp,
      artifacts: artifactMetas,
      pack_type: pack.packType,
      metadata: pack.metadata,
      capture_started_at: capture.captureStartedAt,
      capture_completed_at: capture.captureCompletedAt,
    });

    const packRootSha256 = sha256Hex(canonicalize(core));
    const signed = signPackRoot(packRootSha256);

    const tsa = await timestampSha256(imprintFromHex(packRootSha256));
    custody = appendCustody(custody, {
      actor: "system",
      action: "timestamped",
      detail: `rfc3161:${tsa.tsa}`,
    });

    const ots = await stampOpenTimestamps(packRootSha256);

    const manifest: EvidenceManifest = {
      ...(core as Omit<EvidenceManifest, "pack_root_sha256" | "signing" | "timestamps" | "custody">),
      pack_root_sha256: packRootSha256,
      signing: {
        alg: "Ed25519",
        key_id: signed.keyId,
        signature: signed.signatureBase64,
      },
      timestamps: {
        capture_started_at: capture.captureStartedAt,
        capture_completed_at: capture.captureCompletedAt,
        rfc3161: {
          tsa: tsa.tsa,
          tsa_url: tsa.tsaUrl,
          token_file: "manifest.tsr",
          gen_time: tsa.genTime,
        },
        opentimestamps: {
          file: "manifest.ots",
          status: ots.status,
        },
      },
      custody,
    };

    const verifyUrl = `${siteOrigin()}/verify/${packId}`;
    const certificate = await buildCertificatePdf({ manifest, verifyUrl });
    const manifestJson = `${JSON.stringify(manifest, null, 2)}\n`;
    const verifyMd = [
      "# ForgeKit Evidence Pack — VERIFY",
      "",
      AEP_DISCLAIMER,
      "",
      `Pack ID: ${packId}`,
      `Pack root SHA-256: ${packRootSha256}`,
      `Public verify: ${verifyUrl}`,
      "",
      verifyHintOpenssl(),
      "",
    ].join("\n");

    const zip = buildEvidenceZip([
      { name: "screenshot.png", data: artifactBuffers["screenshot.png"]! },
      { name: "capture.pdf", data: artifactBuffers["capture.pdf"]! },
      { name: "dom.html", data: artifactBuffers["dom.html"]! },
      { name: "headers.json", data: artifactBuffers["headers.json"]! },
      { name: "tls.json", data: artifactBuffers["tls.json"]! },
      { name: "manifest.json", data: manifestJson },
      { name: "manifest.sig", data: signed.signatureBase64 },
      { name: "manifest.tsr", data: tsa.token },
      {
        name: "manifest.ots",
        data: ots.token ?? Buffer.from("skipped\n"),
      },
      { name: "certificate.pdf", data: certificate },
      { name: "VERIFY.md", data: verifyMd },
      { name: "LICENSE-DISCLAIMER.txt", data: `${AEP_DISCLAIMER}\n` },
    ]);

    const prefix = `evidence/${pack.userId ?? "anon"}/${packId}`;
    const writes: Array<Promise<void>> = [];
    for (const [name, buf] of Object.entries(artifactBuffers)) {
      writes.push(
        putEvidenceObject(`${prefix}/${name}`, buf, artifactMetas.find((a) => a.name === name)!.media_type),
      );
    }
    writes.push(
      putEvidenceObject(`${prefix}/manifest.json`, Buffer.from(manifestJson), "application/json"),
    );
    writes.push(
      putEvidenceObject(`${prefix}/manifest.sig`, Buffer.from(signed.signatureBase64), "text/plain"),
    );
    writes.push(
      putEvidenceObject(`${prefix}/manifest.tsr`, tsa.token, "application/timestamp-reply"),
    );
    if (ots.token) {
      writes.push(
        putEvidenceObject(`${prefix}/manifest.ots`, ots.token, "application/octet-stream"),
      );
    }
    writes.push(
      putEvidenceObject(`${prefix}/certificate.pdf`, certificate, "application/pdf"),
    );
    writes.push(
      putEvidenceObject(`${prefix}/archive.zip`, zip, "application/zip"),
    );
    await Promise.all(writes);

    for (const a of artifactMetas) {
      await persistArtifactRow({
        packId,
        name: a.name,
        role: a.role,
        sha256: a.sha256,
        bytes: a.bytes,
        mediaType: a.media_type,
        r2Key: `${prefix}/${a.name}`,
      });
    }

    for (const ev of custody) {
      await persistCustody(packId, ev);
    }

    const retainedUntil = retentionUntil(pack.retentionDays);
    await updateEvidencePack(packId, {
      status: "completed",
      finalUrl: capture.finalUrl,
      packRootSha256,
      manifest,
      r2Prefix: prefix,
      retainedUntil,
      completedAt: new Date().toISOString(),
      error: null,
    });

    if (pack.webhookUrl) {
      try {
        await fetch(pack.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: packId,
            status: "completed",
            pack_root_sha256: packRootSha256,
            verify_url: verifyUrl,
          }),
          signal: AbortSignal.timeout(10_000),
        });
      } catch {
        /* webhook best-effort */
      }
    }
  } catch (e) {
    const message =
      e instanceof Error
        ? [
            e.message,
            e.cause instanceof Error
              ? e.cause.message
              : e.cause
                ? String(e.cause)
                : null,
          ]
            .filter(Boolean)
            .join(": ")
        : "evidence pack failed";
    console.error("[evidence] pack failed", packId, message);
    await updateEvidencePack(packId, {
      status: "failed",
      error: message.slice(0, 500),
    });
    if (pack.webhookUrl) {
      try {
        await fetch(pack.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: packId, status: "failed", error: message }),
          signal: AbortSignal.timeout(10_000),
        });
      } catch {
        /* ignore */
      }
    }
  }
}

export async function createEvidencePackJob(
  input: EvidenceCreateInput,
  opts: { userId: string | null; creditsCharged?: number },
): Promise<EvidencePackRecord> {
  const id = newPackId();
  const retention =
    (input.retention_days as AepRetentionDays | undefined) ??
    AEP_DEFAULT_RETENTION;
  const packType: EvidencePackType = input.pack_type ?? "standard";
  const now = new Date().toISOString();
  const creditsCharged =
    opts.creditsCharged !== undefined
      ? opts.creditsCharged
      : AEP_CREDIT_WEIGHT;

  const record: EvidencePackRecord = {
    id,
    userId: opts.userId,
    status: "pending",
    packType,
    url: input.url,
    finalUrl: null,
    retentionDays: retention,
    retainedUntil: null,
    creditsCharged,
    packRootSha256: null,
    manifest: null,
    metadata: {
      ...(input.metadata ?? {}),
      _viewport_w: input.viewport?.width ?? 1440,
      _viewport_h: input.viewport?.height ?? 900,
      _full_page: input.full_page !== false,
      ...(creditsCharged === 0 ? { _billing: "allowance" } : {}),
    },
    error: null,
    webhookUrl: input.webhook_url ?? null,
    r2Prefix: null,
    binariesPurgedAt: null,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };

  await upsertEvidencePack(record);
  after(() => processEvidencePack(id));
  return record;
}

export { processEvidencePack, AEP_CREDIT_WEIGHT };
