import { createHash } from "node:crypto";
import sharp from "sharp";
import { applyBadgeToPng } from "@/lib/badge";
import { CAPTURE_LIMITS } from "@/lib/capture/limits";
import {
  isR2Configured,
  pdfR2Key,
  putObject,
  streamToR2,
} from "@/lib/storage/r2";

export type ScreenshotFormat = "png" | "jpeg" | "webp";

export type ShotUrls = {
  fullUrl: string;
  displayUrl: string;
  thumbUrl: string;
  lqip: string;
  contentHash: string;
};

function screenshotMime(format: ScreenshotFormat): string {
  if (format === "webp") return "image/webp";
  if (format === "jpeg") return "image/jpeg";
  return "image/png";
}

async function encodeFullImage(
  input: Buffer,
  format: ScreenshotFormat,
): Promise<Buffer> {
  const base = sharp(input, {
    limitInputPixels: CAPTURE_LIMITS.maxInputPixels,
    failOn: "none",
  });
  if (format === "webp") {
    return base.webp({ quality: 90, effort: 4 }).toBuffer();
  }
  if (format === "jpeg") {
    return base.jpeg({ quality: 90 }).toBuffer();
  }
  return base.png().toBuffer();
}

function shotPrefix(tenant: string, contentHash: string): string {
  return `shots/${tenant}/${contentHash}`;
}

export async function processScreenshotCapture(opts: {
  raw: Buffer;
  watermark: boolean;
  tenant?: string;
  format?: ScreenshotFormat;
}): Promise<ShotUrls | { dataUrl: string; contentType: string }> {
  const format = opts.format ?? "png";
  let raster = opts.raw;
  if (opts.watermark) {
    raster = await applyBadgeToPng(raster);
  }

  const full =
    format === "png" ? raster : await encodeFullImage(raster, format);
  const mime = screenshotMime(format);

  const contentHash = createHash("sha256").update(full).digest("hex").slice(0, 16);
  const tenant = opts.tenant ?? "public";

  const meta = await sharp(raster, {
    limitInputPixels: CAPTURE_LIMITS.maxInputPixels,
    failOn: "none",
  }).metadata();

  const display = await sharp(raster)
    .resize({
      width: CAPTURE_LIMITS.displayMaxWidth,
      withoutEnlargement: true,
    })
    .webp({ quality: CAPTURE_LIMITS.displayWebpQ, effort: 4 })
    .toBuffer();

  const thumb = await sharp(raster)
    .resize({
      width: CAPTURE_LIMITS.thumbMaxWidth,
      withoutEnlargement: true,
    })
    .webp({ quality: CAPTURE_LIMITS.thumbWebpQ, effort: 4 })
    .toBuffer();

  const lqipBuf = await sharp(raster)
    .resize({ width: CAPTURE_LIMITS.lqipWidth, withoutEnlargement: true })
    .webp({ quality: 40 })
    .toBuffer();
  const lqip = `data:image/webp;base64,${lqipBuf.toString("base64")}`;

  if (!isR2Configured()) {
    return {
      dataUrl: `data:${mime};base64,${full.toString("base64")}`,
      contentType: mime,
    };
  }

  const prefix = shotPrefix(tenant, contentHash);
  const metaJson = Buffer.from(
    JSON.stringify({
      contentHash,
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      format,
      lqip,
      capturedAt: new Date().toISOString(),
      pipelineVersion: 1,
    }),
  );

  const fullUrl = await putObject(`${prefix}/full.${format}`, full, mime, {
    contentDisposition: `inline; filename="${contentHash}.${format}"`,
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
  chromiumWatermarked?: boolean;
}): Promise<
  | { url: string; r2Key: string; contentHash: string; bytes: number }
  | { dataUrl: string }
> {
  let pdf = opts.raw;
  if (opts.watermark && !opts.chromiumWatermarked) {
    pdf = await opts.applyPdfBadge(pdf);
  }

  const contentHash = createHash("sha256").update(pdf).digest("hex").slice(0, 16);
  const tenant = opts.tenant ?? "public";
  const key = pdfR2Key(tenant, contentHash);

  if (!isR2Configured()) {
    return { dataUrl: `data:application/pdf;base64,${pdf.toString("base64")}` };
  }

  const url = await putObject(key, pdf, "application/pdf", {
    contentDisposition: `attachment; filename="${contentHash}.pdf"`,
  });
  return { url, r2Key: key, contentHash, bytes: pdf.length };
}

export async function streamPdfToR2(opts: {
  stream: ReadableStream<Uint8Array>;
  tenant?: string;
  provisionalHash?: string;
}): Promise<{ url: string; r2Key: string; contentHash: string; bytes: number }> {
  const tenant = opts.tenant ?? "public";
  const contentHash =
    opts.provisionalHash ??
    createHash("sha256")
      .update(`${tenant}:${Date.now()}`)
      .digest("hex")
      .slice(0, 16);
  const key = pdfR2Key(tenant, contentHash);

  const { url, bytes } = await streamToR2(key, opts.stream, "application/pdf", {
    contentDisposition: `attachment; filename="${contentHash}.pdf"`,
  });

  return { url, r2Key: key, contentHash, bytes };
}
