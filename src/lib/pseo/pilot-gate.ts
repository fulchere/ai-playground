import type { GscSegmentMetrics } from "@/lib/gsc/search-analytics";

export const PILOT_GATE_TARGETS = {
  indexation: 0.7,
  reduceCadence: 0.5,
  perTemplateMin: 0.6,
} as const;

export type PublishCadenceDecision = {
  paused: boolean;
  batchLimit: number;
  excludedTemplates: string[];
  reason: string;
};

export function decidePublishCadence(
  indexRate: number | null,
  segments: GscSegmentMetrics[] = [],
): PublishCadenceDecision {
  if (indexRate === null) {
    return {
      paused: false,
      batchLimit: 50,
      excludedTemplates: [],
      reason: "GSC index rate unavailable - default cadence",
    };
  }

  const excludedTemplates = segments
    .filter((s) => s.indexRate !== null && s.indexRate < PILOT_GATE_TARGETS.perTemplateMin)
    .map((s) => s.template);

  if (indexRate < PILOT_GATE_TARGETS.reduceCadence) {
    return {
      paused: true,
      batchLimit: 0,
      excludedTemplates,
      reason: `Indexation ${(indexRate * 100).toFixed(1)}% < 50% - publish paused`,
    };
  }

  if (indexRate < PILOT_GATE_TARGETS.indexation) {
    return {
      paused: false,
      batchLimit: 25,
      excludedTemplates,
      reason: `Indexation ${(indexRate * 100).toFixed(1)}% - reduced to 25/day`,
    };
  }

  return {
    paused: false,
    batchLimit: 50,
    excludedTemplates,
    reason: `Indexation ${(indexRate * 100).toFixed(1)}% - normal cadence`,
  };
}
