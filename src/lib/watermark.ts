export {
  watermarkMeta,
  watermarkSvgLabel,
  watermarkHtmlFooter,
  applyBadgeToPng,
  applyBadgeToPdf,
  injectHtmlFooter,
  badgeLandingUrl,
  DEFAULT_BADGE,
} from "@/lib/badge";

export type { BadgeConfig, BadgeOutputType } from "@/lib/badge";

/** @deprecated use watermarkMeta from badge module */
export function watermarkMetaLegacy(): Record<string, string> {
  return { "X-ForgeKit-Watermark": "true" };
}
