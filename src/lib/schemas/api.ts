import { z } from "zod";

const DEVICE_PRESETS = {
  desktop: { width: 1280, height: 720 },
  "iphone-15": { width: 393, height: 852 },
  "pixel-7": { width: 412, height: 915 },
} as const;

export const screenshotSchema = z
  .object({
    url: z.string().url().optional(),
    html: z.string().min(1).max(2_000_000).optional(),
    fullPage: z.boolean().optional().default(false),
    width: z.number().min(320).max(3840).optional(),
    height: z.number().min(240).max(2160).optional(),
    format: z.enum(["png", "jpeg", "webp"]).optional().default("png"),
    /** Dismiss known cookie consent modals (Browserless). */
    blockCookieBanners: z.boolean().optional().default(false),
    /** Block ads/trackers for cleaner agent vision. */
    blockAds: z.boolean().optional().default(false),
    /** Cap full-page height in CSS pixels (avoids Playwright crashes). */
    maxHeight: z.number().min(400).max(16_000).optional(),
    /** Capture a single element instead of the viewport. */
    selector: z.string().max(500).optional(),
    device: z.enum(["desktop", "iphone-15", "pixel-7"]).optional(),
  })
  .refine((d) => d.url || d.html, { message: "url or html required" })
  .transform((d) => {
    const preset = d.device ? DEVICE_PRESETS[d.device] : null;
    return {
      ...d,
      width: d.width ?? preset?.width ?? 1280,
      height: d.height ?? preset?.height ?? 720,
    };
  });

export const pdfSchema = z
  .object({
    url: z.string().url().optional(),
    html: z.string().min(1).max(2_000_000).optional(),
    format: z.enum(["A4", "Letter"]).optional().default("A4"),
    blockCookieBanners: z.boolean().optional().default(false),
    blockAds: z.boolean().optional().default(false),
  })
  .refine((d) => d.url || d.html, { message: "url or html required" });

export const ogSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(200).optional(),
  template: z.enum(["default", "gradient", "minimal"]).optional().default("default"),
});

export const qrSchema = z.object({
  data: z.string().min(1).max(2048),
  size: z.number().min(128).max(1024).optional().default(256),
  format: z.enum(["png", "svg"]).optional().default("png"),
  color: z.string().optional().default("#000000"),
  background: z.string().optional().default("#ffffff"),
});

export const qrDecodeSchema = z.object({
  /** Raw image bytes as base64 (with or without data: URL prefix). */
  imageBase64: z.string().min(1).max(5_000_000).optional(),
  /** Public HTTPS image URL to fetch and decode. */
  imageUrl: z.string().url().optional(),
}).refine((d) => d.imageBase64 || d.imageUrl, {
  message: "imageBase64 or imageUrl required",
});

export const linkPreviewSchema = z.object({
  url: z.string().url(),
});

export const jsonValidateSchema = z.object({
  json: z.unknown(),
  schema: z.record(z.string(), z.unknown()).optional(),
});

export const shipPackSchema = z.object({
  name: z.string().min(1).max(120),
  url: z.string().url(),
  description: z.string().max(500).optional(),
  logoUrl: z.string().url().optional(),
});

export const shipVerifySchema = z.object({
  url: z.string().url(),
});

export const shipBundleSchema = z.object({
  name: z.string().min(1).max(120),
  url: z.string().url(),
  description: z.string().max(500).optional(),
  logoUrl: z.string().url().optional(),
  certificateTitle: z.string().max(120).optional(),
});

export const shipBundlePremiumSchema = shipBundleSchema.extend({
  screenshotFullPage: z.boolean().optional().default(true),
});

export const moneyAllocateSchema = z.object({
  /** Decimal string total in major units, e.g. "100.00". */
  total: z.string().regex(/^\d+(\.\d{1,8})?$/),
  /** Relative weights; parts sum exactly to total via largest remainder. */
  weights: z.array(z.number().positive()).min(1).max(100),
  /** Decimal places for currency (USD=2, JPY=0, BHD=3). */
  decimals: z.number().int().min(0).max(8).optional().default(2),
  mode: z.enum(["largest_remainder"]).optional().default("largest_remainder"),
});

export const businessDaysSchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Business days to add (positive) or count until end if `end` set. */
  n: z.number().int().min(-3660).max(3660).optional(),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  country: z.enum(["US", "GB", "DE", "CA", "AU"]).optional().default("US"),
  extraHolidays: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(50).optional(),
}).refine((d) => d.n !== undefined || d.end, {
  message: "n or end required",
});

export type ScreenshotInput = z.infer<typeof screenshotSchema>;
export type PdfInput = z.infer<typeof pdfSchema>;
export type OgInput = z.infer<typeof ogSchema>;
export type QrInput = z.infer<typeof qrSchema>;
export type QrDecodeInput = z.infer<typeof qrDecodeSchema>;
export type LinkPreviewInput = z.infer<typeof linkPreviewSchema>;
export type JsonValidateInput = z.infer<typeof jsonValidateSchema>;
export type ShipPackInput = z.infer<typeof shipPackSchema>;
export type ShipVerifyInput = z.infer<typeof shipVerifySchema>;
export type ShipBundleInput = z.infer<typeof shipBundleSchema>;
export type ShipBundlePremiumInput = z.infer<typeof shipBundlePremiumSchema>;
export type MoneyAllocateInput = z.infer<typeof moneyAllocateSchema>;
export type BusinessDaysInput = z.infer<typeof businessDaysSchema>;
