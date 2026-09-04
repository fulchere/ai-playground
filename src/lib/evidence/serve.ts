import { buildCertificatePdf } from "@/lib/evidence/certificate";
import {
  getEvidencePack,
  memoryGetFile,
  presignEvidenceKey,
  readEvidenceObject,
} from "@/lib/evidence/store";
import type { EvidencePackRecord } from "@/lib/evidence/types";
import { errors } from "@/lib/api/errors";

function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://useforgekit.dev"
  );
}

export function assertPackOwner(
  pack: EvidencePackRecord,
  userId: string | null | undefined,
): Response | null {
  if (pack.userId && pack.userId !== userId) {
    return errors.unauthorized();
  }
  return null;
}

export async function serveEvidenceArchive(
  pack: EvidencePackRecord,
): Promise<Response> {
  if (pack.status !== "completed") {
    return errors.badRequest("Pack is not ready");
  }
  if (pack.binariesPurgedAt) {
    return errors.gone(
      "Evidence pack binaries expired; verify URL and certificate remain available",
    );
  }
  if (!pack.r2Prefix) {
    return errors.badRequest("Pack is not ready");
  }

  const key = `${pack.r2Prefix}/archive.zip`;
  const mem = memoryGetFile(key);
  if (mem) {
    return new Response(new Uint8Array(mem), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${pack.id}.zip"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  const signed = await presignEvidenceKey(key);
  if (signed) {
    return new Response(null, {
      status: 302,
      headers: { Location: signed, "Cache-Control": "private, no-store" },
    });
  }

  const buf = await readEvidenceObject(key);
  if (!buf) return errors.notFound("Archive not found");
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${pack.id}.zip"`,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function serveEvidenceCertificate(
  pack: EvidencePackRecord,
): Promise<Response> {
  if (pack.status !== "completed") {
    return errors.badRequest("Pack is not ready");
  }

  const pdfHeaders = {
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename="${pack.id}-certificate.pdf"`,
    "Cache-Control": "private, no-store",
  };

  // After purge: regenerate from sealed manifest (no R2 needed).
  if (pack.binariesPurgedAt) {
    if (!pack.manifest) {
      return errors.notFound("Certificate not available");
    }
    const pdf = await buildCertificatePdf({
      manifest: pack.manifest,
      verifyUrl: `${siteOrigin()}/verify/${pack.id}`,
    });
    return new Response(new Uint8Array(pdf), { headers: pdfHeaders });
  }

  if (!pack.r2Prefix) {
    return errors.badRequest("Pack is not ready");
  }

  const key = `${pack.r2Prefix}/certificate.pdf`;
  const mem = memoryGetFile(key);
  if (mem) {
    return new Response(new Uint8Array(mem), { headers: pdfHeaders });
  }

  const signed = await presignEvidenceKey(key);
  if (signed) {
    return new Response(null, {
      status: 302,
      headers: { Location: signed, "Cache-Control": "private, no-store" },
    });
  }

  const buf = await readEvidenceObject(key);
  if (buf) {
    return new Response(new Uint8Array(buf), { headers: pdfHeaders });
  }

  // Fallback regenerate if object missing but manifest exists
  if (pack.manifest) {
    const pdf = await buildCertificatePdf({
      manifest: pack.manifest,
      verifyUrl: `${siteOrigin()}/verify/${pack.id}`,
    });
    return new Response(new Uint8Array(pdf), { headers: pdfHeaders });
  }

  return errors.notFound("Certificate not found");
}

export { getEvidencePack };
