import { z } from "zod";

export const screenshotSchema = z.object({
  url: z.string().url(),
  fullPage: z.boolean().optional().default(false),
  width: z.number().min(320).max(3840).optional().default(1280),
  height: z.number().min(240).max(2160).optional().default(720),
  format: z.enum(["png", "jpeg", "webp"]).optional().default("png"),
});

export const pdfSchema = z.object({
  url: z.string().url().optional(),
  html: z.string().optional(),
  format: z.enum(["A4", "Letter"]).optional().default("A4"),
}).refine((d) => d.url || d.html, { message: "url or html required" });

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

export const linkPreviewSchema = z.object({
  url: z.string().url(),
});

export const jsonValidateSchema = z.object({
  json: z.unknown(),
  schema: z.record(z.string(), z.unknown()).optional(),
});

export type ScreenshotInput = z.infer<typeof screenshotSchema>;
export type PdfInput = z.infer<typeof pdfSchema>;
export type OgInput = z.infer<typeof ogSchema>;
export type QrInput = z.infer<typeof qrSchema>;
export type LinkPreviewInput = z.infer<typeof linkPreviewSchema>;
export type JsonValidateInput = z.infer<typeof jsonValidateSchema>;
