import type { PageRow } from "./seed-mappers";
import { pageRowToKey } from "./seed-mappers";

export const STAGED_RETRO_PUBLISH_COUNT = 140;
export const STAGED_PAGES_PER_DAY = 50;

export type StagedQueueEntry = {
  page_key: string;
  scheduled_for: string;
  batch_id: string;
  template: string;
};

export type StagedSeedPlan = {
  pages: PageRow[];
  queueEntries: StagedQueueEntry[];
  summary: {
    retroPublished: number;
    draft: number;
    queued: number;
    skippedQuality: number;
    byTemplate: Record<string, { draft: number; queued: number; retro: number }>;
  };
};

function pageDensity(page: PageRow): number {
  return page.data_point_count * page.word_count;
}

function formatBatchId(date: string, template: string, batchNum: number): string {
  return `pilot-${date}-${template}-${String(batchNum).padStart(2, "0")}`;
}

export function buildStagedSeedPlan(pages: PageRow[], pilotDate = new Date()): StagedSeedPlan {
  const dateStr = pilotDate.toISOString().slice(0, 10);
  const updatedPages = pages.map((p) => ({ ...p }));
  const queueEntries: StagedQueueEntry[] = [];
  const byTemplate: StagedSeedPlan["summary"]["byTemplate"] = {};

  const nonHubCandidates = updatedPages
    .filter((p) => p.template !== "hub" && p.status !== "noindex")
    .sort((a, b) => pageDensity(b) - pageDensity(a));

  const retroKeys = new Set(
    nonHubCandidates.slice(0, STAGED_RETRO_PUBLISH_COUNT).map((p) => pageRowToKey(p)),
  );

  let retroPublished = 0;
  let draft = 0;
  let skippedQuality = 0;

  for (const page of updatedPages) {
    if (page.template === "hub") continue;

    if (page.status === "noindex") {
      skippedQuality++;
      continue;
    }

    const key = pageRowToKey(page);
    if (retroKeys.has(key)) {
      page.status = "published";
      page.published_at = new Date().toISOString();
      retroPublished++;
      if (!byTemplate[page.template]) {
        byTemplate[page.template] = { draft: 0, queued: 0, retro: 0 };
      }
      byTemplate[page.template].retro++;
      continue;
    }

    page.status = "draft";
    page.published_at = new Date(0).toISOString();
    draft++;
    if (!byTemplate[page.template]) {
      byTemplate[page.template] = { draft: 0, queued: 0, retro: 0 };
    }
    byTemplate[page.template].draft++;
  }

  const draftByTemplate = new Map<string, PageRow[]>();
  for (const page of updatedPages) {
    if (page.status !== "draft") continue;
    const list = draftByTemplate.get(page.template) ?? [];
    list.push(page);
    draftByTemplate.set(page.template, list);
  }

  for (const [template, templatePages] of draftByTemplate) {
    let batchNum = 1;
    for (let i = 0; i < templatePages.length; i += STAGED_PAGES_PER_DAY) {
      const dayOffset = Math.floor(i / STAGED_PAGES_PER_DAY);
      const scheduled = new Date(pilotDate);
      scheduled.setUTCDate(scheduled.getUTCDate() + dayOffset);
      const batchId = formatBatchId(dateStr, template, batchNum);

      for (const page of templatePages.slice(i, i + STAGED_PAGES_PER_DAY)) {
        queueEntries.push({
          page_key: pageRowToKey(page),
          scheduled_for: scheduled.toISOString(),
          batch_id: batchId,
          template,
        });
        byTemplate[template].queued++;
      }

      batchNum++;
    }
  }

  return {
    pages: updatedPages,
    queueEntries,
    summary: {
      retroPublished,
      draft,
      queued: queueEntries.length,
      skippedQuality,
      byTemplate,
    },
  };
}
