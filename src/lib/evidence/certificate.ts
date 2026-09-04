import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import {
  AEP_DISCLAIMER,
  assertAepCopySafe,
} from "@/lib/evidence/constants";
import type { EvidenceManifest } from "@/lib/evidence/types";

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars) {
      if (cur) lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * Human-readable certificate PDF. Not the evidentiary object — ZIP is.
 */
export async function buildCertificatePdf(opts: {
  manifest: EvidenceManifest;
  verifyUrl: string;
}): Promise<Buffer> {
  assertAepCopySafe(AEP_DISCLAIMER);
  assertAepCopySafe(opts.verifyUrl);

  const doc = await PDFDocument.create();
  let page = doc.addPage([612, 792]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const qrPng = await QRCode.toBuffer(opts.verifyUrl, {
    type: "png",
    width: 128,
    margin: 1,
    errorCorrectionLevel: "M",
  });
  const qrImage = await doc.embedPng(qrPng);
  page.drawImage(qrImage, {
    x: 612 - 48 - 96,
    y: 792 - 48 - 96,
    width: 96,
    height: 96,
  });

  let y = 740;
  const left = 48;
  const draw = (text: string, size = 11, useBold = false) => {
    if (y < 72) {
      page = doc.addPage([612, 792]);
      y = 740;
    }
    page.drawText(text, {
      x: left,
      y,
      size,
      font: useBold ? bold : font,
      color: rgb(0.1, 0.1, 0.12),
    });
    y -= size + 6;
  };

  draw("ForgeKit Evidence Pack Certificate", 18, true);
  draw("Tamper-evident capture summary (not an affidavit)", 10);
  y -= 8;

  draw(`Pack ID: ${opts.manifest.pack_id}`, 11, true);
  draw(`Created: ${opts.manifest.created_at}`);
  draw(`URL: ${opts.manifest.request.url}`);
  if (opts.manifest.request.final_url !== opts.manifest.request.url) {
    draw(`Final URL: ${opts.manifest.request.final_url}`);
  }
  draw(`Pack root SHA-256:`, 11, true);
  for (const line of wrapText(opts.manifest.pack_root_sha256, 72)) {
    draw(line, 9);
  }

  y -= 4;
  draw("Artifacts", 12, true);
  for (const a of opts.manifest.artifacts) {
    draw(`• ${a.name} (${a.role}) — ${a.bytes} bytes`, 9);
    draw(`  sha256: ${a.sha256}`, 8);
  }

  y -= 4;
  draw("Timestamp (RFC 3161)", 12, true);
  draw(`TSA: ${opts.manifest.timestamps.rfc3161.tsa}`);
  draw(
    `genTime: ${opts.manifest.timestamps.rfc3161.gen_time ?? "see manifest.tsr"}`,
  );
  draw(
    `OpenTimestamps: ${opts.manifest.timestamps.opentimestamps.status}`,
  );

  if (opts.manifest.metadata.pack_type === "map" && opts.manifest.metadata.map) {
    y -= 4;
    draw("MAP metadata", 12, true);
    const m = opts.manifest.metadata.map;
    if (m.map_price_cents != null) {
      draw(`MAP floor: ${formatCents(m.map_price_cents)} (${m.map_price_cents} cents)`);
    }
    if (m.observed_price_cents != null) {
      draw(
        `Observed price: ${formatCents(m.observed_price_cents)} (${m.observed_price_cents} cents)`,
      );
    }
    if (m.sku) draw(`SKU: ${m.sku}`);
  }

  y -= 4;
  draw("Verify", 12, true);
  draw(`Public verify: ${opts.verifyUrl}`, 9);
  draw(`Scan QR (top right) or open the URL above.`, 9);
  draw(`Signature: Ed25519 key ${opts.manifest.signing.key_id}`, 9);

  y -= 10;
  draw("Disclaimer", 12, true);
  for (const line of wrapText(AEP_DISCLAIMER, 86)) {
    draw(line, 8);
  }

  const bytes = await doc.save();
  return Buffer.from(bytes);
}
