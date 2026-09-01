import type { GscSegmentMetrics } from "@/lib/gsc/search-analytics";
import { FROZEN_PUBLISH_TEMPLATES } from "@/lib/pseo/template-priority";

export const PILOT_GATE_TARGETS = {
  indexation: 0.7,
  reduceCadence: 0.5,
  perTemplateMin: 0.6,
} as const;

export const NORMAL_BATCH_LIMIT = 30;
export const REDUCED_BATCH_LIMIT = 25;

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
  const frozenTemplates = [...FROZEN_PUBLISH_TEMPLATES];

  if (indexRate === null) {
    return {
      paused: false,
      batchLimit: NORMAL_BATCH_LIMIT,
      excludedTemplates: frozenTemplates,
      reason: "GSC index rate unavailable - default cadence (screenshot/qr frozen)",
    };
  }

  const excludedTemplates = [
    ...new Set([
      ...frozenTemplates,
      ...segments
        .filter((s) => s.indexRate !== null && s.indexRate < PILOT_GATE_TARGETS.perTemplateMin)
        .map((s) => s.template),
    ]),
  ];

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
      batchLimit: REDUCED_BATCH_LIMIT,
      excludedTemplates,
      reason: `Indexation ${(indexRate * 100).toFixed(1)}% - reduced to ${REDUCED_BATCH_LIMIT}/day`,
    };
  }

  return {
    paused: false,
    batchLimit: NORMAL_BATCH_LIMIT,
    excludedTemplates,
    reason: `Indexation ${(indexRate * 100).toFixed(1)}% - normal cadence (${NORMAL_BATCH_LIMIT}/day)`,
  };
}
