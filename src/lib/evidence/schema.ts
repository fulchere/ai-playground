import { z } from "zod";

export const evidencePackCreateSchema = z.object({
  url: z.string().url(),
  pack_type: z.enum(["standard", "map"]).optional().default("standard"),
  viewport: z
    .object({
      width: z.number().int().min(320).max(3840).optional(),
      height: z.number().int().min(240).max(2160).optional(),
    })
    .optional(),
  full_page: z.boolean().optional().default(true),
  retention_days: z.union([z.literal(7), z.literal(30), z.literal(90), z.literal(365), z.literal(2555)]).optional(),
  metadata: z
    .object({
      case_id: z.string().max(200).optional(),
      map_price_cents: z.number().int().nonnegative().optional(),
      observed_price_cents: z.number().int().nonnegative().optional(),
      sku: z.string().max(200).optional(),
    })
    .passthrough()
    .optional(),
  webhook_url: z.string().url().optional(),
});

export type EvidencePackCreateBody = z.infer<typeof evidencePackCreateSchema>;
