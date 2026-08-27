import { createHash } from "node:crypto";
import sharp from "sharp";
import { applyBadgeToPng } from "@/lib/badge";
import { CAPTURE_LIMITS } from "@/lib/capture/limits";
import { isR2Configured, putObject } from "@/lib/storage/r2";

export type ShotUrls = {
  fullUrl: string;
  displayUrl: string;
  thumbUrl: string;
  lqip: string;
  contentHash: string;
};

function shotPrefix(tenant: string, contentHash: string): string {
  return `shots/${tenant}/${contentHash}`;
}

export async function processScreenshotCapture(opts: {
  raw: Buffer;
  watermark: boolean;
  tenant?: string;
}): Promise<ShotUrls | { dataUrl: string }> {
  let png = opts.raw;
  if (opts.watermark) {
    png = await applyBadgeToPng(png);
  }

  const contentHash = createHash("sha256").update(png).digest("hex").slice(0, 16);
  const tenant = opts.tenant ?? "public";

  const base = sharp(png, {
    limitInputPixels: CAPTURE_LIMITS.maxInputPixels,
    failOn: "none",
  });
  const meta = await base.metadata();

  const display = await sharp(png)
    .resize({
      width: CAPTURE_LIMITS.displayMaxWidth,
      withoutEnlargement: true,
    })
    .webp({ quality: CAPTURE_LIMITS.displayWebpQ, effort: 4 })
    .toBuffer();

  const thumb = await sharp(png)
    .resize({
      width: CAPTURE_LIMITS.thumbMaxWidth,
      withoutEnlargement: true,
    })
    .webp({ quality: CAPTURE_LIMITS.thumbWebpQ, effort: 4 })
    .toBuffer();

  const lqipBuf = await sharp(png)
    .resize({ width: CAPTURE_LIMITS.lqipWidth, withoutEnlargement: true })
    .webp({ quality: 40 })
    .toBuffer();
  const lqip = `data:image/webp;base64,${lqipBuf.toString("base64")}`;

  if (!isR2Configured()) {
    return {
      dataUrl: `data:image/png;base64,${png.toString("base64")}`,
    };
  }

  const prefix = shotPrefix(tenant, contentHash);
  const metaJson = Buffer.from(
    JSON.stringify({
      contentHash,
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      lqip,
      capturedAt: new Date().toISOString(),
      pipelineVersion: 1,
    }),
  );

  const fullUrl = await putObject(`${prefix}/full.png`, png, "image/png", {
    contentDisposition: `inline; filename="${contentHash}.png"`,
  });
  const displayUrl = await putObject(
    `${prefix}/display.webp`,
    display,
    "image/webp",
  );
  const thumbUrl = await putObject(`${prefix}/thumb.webp`, thumb, "image/webp");
  await putObject(`${prefix}/meta.json`, metaJson, "application/json", {
    cacheControl: "public, max-age=3600",
  });

  return { fullUrl, displayUrl, thumbUrl, lqip, contentHash };
}

export async function processPdfCapture(opts: {
  raw: Buffer;
  watermark: boolean;
  tenant?: string;
  applyPdfBadge: (buf: Buffer) => Promise<Buffer>;
}): Promise<{ url: string } | { dataUrl: string }> {
  let pdf = opts.raw;
  if (opts.watermark) {
    pdf = await opts.applyPdfBadge(pdf);
  }

  if (!isR2Configured()) {
    return { dataUrl: `data:application/pdf;base64,${pdf.toString("base64")}` };
  }

  const contentHash = createHash("sha256").update(pdf).digest("hex").slice(0, 16);
  const tenant = opts.tenant ?? "public";
  const key = `pdfs/${tenant}/${contentHash}.pdf`;
  const url = await putObject(key, pdf, "application/pdf", {
    contentDisposition: `attachment; filename="${contentHash}.pdf"`,
  });
  return { url };
}
