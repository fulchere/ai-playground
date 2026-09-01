#!/usr/bin/env npx tsx
/**
 * Seed Supabase pSEO tables from data/pseo/*.json
 * Usage:
 *   npx tsx scripts/pseo/seed-db.ts
 *   npx tsx scripts/pseo/seed-db.ts --dry-run
 *   npx tsx scripts/pseo/seed-db.ts --truncate
 *   npx tsx scripts/pseo/seed-db.ts --staged
 *   npx tsx scripts/pseo/seed-db.ts --staged --dry-run
 */
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { createClient } from "@supabase/supabase-js";
import competitorsJson from "../../data/pseo/competitors.json";
import pdfFormatsJson from "../../data/pseo/pdf-formats.json";
import qrUseCasesJson from "../../data/pseo/qr-use-cases.json";
import integrationsJson from "../../data/pseo/integrations.json";
import bestApiJson from "../../data/pseo/best-api-matrix.json";
import screenshotTargetsJson from "../../data/pseo/screenshot-targets.json";
import {
  buildSeedBundle,
  pathToPageKey,
  pageRowToKey,
  dbLookupFromPageKey,
  type CompetitorRow,
  type PageRow,
  type PageDataPointRow,
} from "../../src/lib/pseo/seed-mappers";
import { buildLinkGraph, type LinkGraphEntry } from "../../src/lib/pseo/link-graph";
import { WORKFLOW_TEMPLATES } from "../../src/lib/pseo/templates";
import { buildStagedSeedPlan } from "../../src/lib/pseo/staged-seed";
import type { Competitor, ScreenshotTarget, PdfFormat, QrUseCase, Integration, BestApiEntry } from "../../src/lib/pseo/types";

const ROOT = join(import.meta.dirname, "../..");
const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const truncate = args.has("--truncate");
const staged = args.has("--staged");
const emitSql = args.has("--emit-sql");
const emitSqlDir = args.has("--emit-sql-dir");

function loadEnv() {
  const envPath = join(ROOT, ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim();
  }
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function sqlLiteral(val: string): string {
  return `'${val.replace(/'/g, "''")}'`;
}

function sqlJson(val: unknown): string {
  return `${sqlLiteral(JSON.stringify(val))}::jsonb`;
}

function sqlTextArray(arr: string[]): string {
  return `ARRAY[${arr.map(sqlLiteral).join(",")}]::text[]`;
}

function emitSqlBatches(
  bundle: ReturnType<typeof buildSeedBundle>,
  linkGraph: LinkGraphEntry[],
): string[] {
  const batches: string[] = [];

  if (truncate) {
    batches.push(`
      delete from public.page_links;
      delete from public.page_data_points;
      delete from public.publish_queue;
      delete from public.pages;
      delete from public.competitors;
    `);
  }

  for (const batch of chunk(bundle.competitors, 50)) {
    const values = batch
      .map(
        (c) =>
          `(${sqlLiteral(c.slug)}, ${sqlLiteral(c.name)}, ${sqlLiteral(c.category)}, ${sqlJson(c.pricing_tiers)}, ${sqlJson(c.feature_matrix)}, ${sqlTextArray(c.strengths)}, ${sqlTextArray(c.weaknesses)}, ${sqlLiteral(c.last_verified)}::timestamptz)`,
      )
      .join(",\n");
    batches.push(`
      insert into public.competitors (slug, name, category, pricing_tiers, feature_matrix, strengths, weaknesses, last_verified)
      values ${values}
      on conflict (slug) do update set
        name = excluded.name,
        category = excluded.category,
        pricing_tiers = excluded.pricing_tiers,
        feature_matrix = excluded.feature_matrix,
        strengths = excluded.strengths,
        weaknesses = excluded.weaknesses,
        last_verified = excluded.last_verified,
        updated_at = now();
    `);
  }

  for (const batch of chunk(bundle.pages, 100)) {
    const values = batch
      .map(
        (p) =>
          `(${sqlLiteral(p.slug)}, ${sqlLiteral(p.template)}::public.page_template, ${p.category ? sqlLiteral(p.category) : "null"}, ${sqlLiteral(p.title)}, ${p.meta_title ? sqlLiteral(p.meta_title) : "null"}, ${p.meta_description ? sqlLiteral(p.meta_description) : "null"}, ${sqlJson(p.attributes)}, ${sqlTextArray(p.tags)}, ${sqlLiteral(p.status)}::public.page_status, ${sqlLiteral(p.content_hash)}, ${p.word_count}, ${p.data_point_count}, ${sqlLiteral(p.published_at)}::timestamptz, now())`,
      )
      .join(",\n");
    batches.push(`
      insert into public.pages (slug, template, category, title, meta_title, meta_description, attributes, tags, status, content_hash, word_count, data_point_count, published_at, updated_at)
      values ${values}
      on conflict (slug) do update set
        template = excluded.template,
        category = excluded.category,
        title = excluded.title,
        meta_title = excluded.meta_title,
        meta_description = excluded.meta_description,
        attributes = excluded.attributes,
        tags = excluded.tags,
        status = excluded.status,
        content_hash = excluded.content_hash,
        word_count = excluded.word_count,
        data_point_count = excluded.data_point_count,
        published_at = excluded.published_at,
        updated_at = now();
    `);
  }

  for (const batch of chunk(bundle.dataPoints, 200)) {
    const selects = batch
      .map((dp) => {
        const { template, slug } = dbLookupFromPageKey(dp.page_key);
        return `select p.id, ${sqlLiteral(dp.key)}, ${sqlJson(dp.value)}, ${sqlLiteral(dp.source)} from public.pages p where p.slug = ${sqlLiteral(slug)} and p.template = ${sqlLiteral(template)}::public.page_template`;
      })
      .join("\nunion all\n");
    batches.push(`
      insert into public.page_data_points (page_id, key, value, source)
      ${selects}
      on conflict (page_id, key) do update set
        value = excluded.value,
        source = excluded.source;
    `.trim());
  }

  const linkRows: Array<{ sourceKey: string; targetKey: string; linkType: string; anchorText: string }> = [];
  for (const entry of linkGraph) {
    const targetKey = pathToPageKey(entry.targetPath);
    if (!targetKey) continue;
    linkRows.push({
      sourceKey: entry.sourceKey,
      targetKey,
      linkType: entry.linkType,
      anchorText: entry.anchorText,
    });
  }

  for (const batch of chunk(linkRows, 150)) {
    const selects = batch
      .map((l) => {
        const source = dbLookupFromPageKey(l.sourceKey);
        const target = dbLookupFromPageKey(l.targetKey);
        return `select s.id, t.id, ${sqlLiteral(l.linkType)}, ${sqlLiteral(l.anchorText)} from public.pages s, public.pages t where s.slug = ${sqlLiteral(source.slug)} and s.template = ${sqlLiteral(source.template)}::public.page_template and t.slug = ${sqlLiteral(target.slug)} and t.template = ${sqlLiteral(target.template)}::public.page_template and s.id <> t.id`;
      })
      .join("\nunion all\n");
    batches.push(`
      insert into public.page_links (source_page_id, target_page_id, link_type, anchor_text)
      ${selects}
      on conflict (source_page_id, target_page_id, link_type) do update set
        anchor_text = excluded.anchor_text;
    `);
  }

  return batches;
}

async function main() {
  loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  let bundle = buildSeedBundle({
    competitors: competitorsJson as Competitor[],
    screenshots: screenshotTargetsJson as ScreenshotTarget[],
    pdfFormats: pdfFormatsJson as PdfFormat[],
    qrUseCases: qrUseCasesJson as QrUseCase[],
    integrations: integrationsJson as Integration[],
    bestApi: bestApiJson as BestApiEntry[],
  });

  let stagedPlan: ReturnType<typeof buildStagedSeedPlan> | null = null;
  if (staged) {
    stagedPlan = buildStagedSeedPlan(bundle.pages);
    bundle = { ...bundle, pages: stagedPlan.pages };
  }

  const linkGraph = buildLinkGraph({
    competitors: competitorsJson as Competitor[],
    screenshots: screenshotTargetsJson as ScreenshotTarget[],
    pdfFormats: pdfFormatsJson as PdfFormat[],
    qrUseCases: qrUseCasesJson as QrUseCase[],
    integrations: integrationsJson as Integration[],
    bestApi: bestApiJson as BestApiEntry[],
    workflows: WORKFLOW_TEMPLATES.map((w) => ({ slug: w.slug, title: w.title, tool: w.tool })),
  });

  const summary = {
    competitors: bundle.competitors.length,
    pages: bundle.pages.length,
    dataPoints: bundle.dataPoints.length,
    links: linkGraph.length,
    byTemplate: {} as Record<string, number>,
    byStatus: {} as Record<string, number>,
  };

  for (const p of bundle.pages) {
    summary.byTemplate[p.template] = (summary.byTemplate[p.template] ?? 0) + 1;
    summary.byStatus[p.status] = (summary.byStatus[p.status] ?? 0) + 1;
  }

  console.log("Seed bundle:", JSON.stringify(summary, null, 2));

  if (stagedPlan) {
    console.log("Staged rollout:", JSON.stringify(stagedPlan.summary, null, 2));
    if (dryRun) {
      console.log("Dry run - no writes.");
      return;
    }
  } else if (dryRun) {
    console.log("Dry run - no writes.");
    return;
  }

  if (emitSql || emitSqlDir) {
    const batches = emitSqlBatches(bundle, linkGraph);
    if (emitSqlDir) {
      const { mkdirSync, writeFileSync } = await import("fs");
      const outDir = join(ROOT, "scripts/pseo/.seed-batches");
      mkdirSync(outDir, { recursive: true });
      batches.forEach((sql, i) => {
        writeFileSync(join(outDir, `batch-${String(i + 1).padStart(3, "0")}.sql`), sql);
      });
      console.log(`Wrote ${batches.length} SQL batches to ${outDir}`);
      return;
    }
    console.log(JSON.stringify({ batchCount: batches.length, batches }));
    return;
  }

  if (!url || !key) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  if (truncate) {
    console.log("Truncating pSEO tables...");
    await supabase.from("page_links").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("page_data_points").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("publish_queue").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("pages").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("competitors").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  }

  console.log("Upserting competitors...");
  const { error: compErr } = await supabase.from("competitors").upsert(bundle.competitors as CompetitorRow[], { onConflict: "slug" });
  if (compErr) throw compErr;

  console.log("Upserting pages...");
  for (const batch of chunk(bundle.pages, 200)) {
    const rows = batch.map((p: PageRow) => ({
      slug: p.slug,
      template: p.template,
      category: p.category,
      title: p.title,
      meta_title: p.meta_title,
      meta_description: p.meta_description,
      attributes: p.attributes,
      tags: p.tags,
      status: p.status,
      content_hash: p.content_hash,
      word_count: p.word_count,
      data_point_count: p.data_point_count,
      published_at: p.published_at,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase.from("pages").upsert(rows, { onConflict: "slug" });
    if (error) throw error;
  }

  const pageRows: Array<{ id: string; slug: string; template: string }> = [];
  const pageBatchSize = 1000;
  for (let from = 0; ; from += pageBatchSize) {
    const { data, error } = await supabase
      .from("pages")
      .select("id, slug, template")
      .range(from, from + pageBatchSize - 1);
    if (error) throw error;
    if (!data?.length) break;
    pageRows.push(...data);
    if (data.length < pageBatchSize) break;
  }

  const bundleBySlug = new Map(bundle.pages.map((p) => [p.slug, p]));
  const idByKey = new Map<string, string>();
  for (const row of pageRows) {
    const page = bundleBySlug.get(row.slug);
    if (page) idByKey.set(pageRowToKey(page), row.id);
  }

  console.log("Upserting page_data_points...");
  for (const batch of chunk(bundle.dataPoints, 500)) {
    const rows = batch
      .map((dp: PageDataPointRow) => {
        const pageId = idByKey.get(dp.page_key);
        if (!pageId) return null;
        return {
          page_id: pageId,
          key: dp.key,
          value: dp.value,
          source: dp.source,
        };
      })
      .filter((row): row is { page_id: string; key: string; value: unknown; source: string } => row !== null);
    if (rows.length === 0) continue;
    const { error } = await supabase.from("page_data_points").upsert(rows, { onConflict: "page_id,key" });
    if (error) throw error;
  }

  console.log("Upserting page_links...");
  const linkRows: Array<{ source_page_id: string; target_page_id: string; link_type: string; anchor_text: string }> = [];
  for (const entry of linkGraph) {
    const sourceId = idByKey.get(entry.sourceKey);
    const targetKey = pathToPageKey(entry.targetPath);
    const targetId = targetKey ? idByKey.get(targetKey) : undefined;
    if (!sourceId || !targetId || sourceId === targetId) continue;
    linkRows.push({
      source_page_id: sourceId,
      target_page_id: targetId,
      link_type: entry.linkType,
      anchor_text: entry.anchorText,
    });
  }

  for (const batch of chunk(linkRows, 500)) {
    const { error } = await supabase.from("page_links").upsert(batch, { onConflict: "source_page_id,target_page_id,link_type" });
    if (error) throw error;
  }

  if (staged && stagedPlan) {
    console.log("Replacing publish_queue for staged rollout...");
    await supabase.from("publish_queue").delete().neq("id", "00000000-0000-0000-0000-000000000000");

    const queueRows = stagedPlan.queueEntries
      .map((entry) => {
        const pageId = idByKey.get(entry.page_key);
        if (!pageId) return null;
        return {
          page_id: pageId,
          scheduled_for: entry.scheduled_for,
          batch_id: entry.batch_id,
          status: "pending",
        };
      })
      .filter((row): row is { page_id: string; scheduled_for: string; batch_id: string; status: string } => row !== null);

    for (const batch of chunk(queueRows, 500)) {
      const { error } = await supabase.from("publish_queue").insert(batch);
      if (error) throw error;
    }

    console.log(`  publish_queue: ${queueRows.length} entries`);
  }

  console.log("Seed complete.");
  console.log(`  competitors: ${bundle.competitors.length}`);
  console.log(`  pages: ${bundle.pages.length}`);
  console.log(`  data_points: ${bundle.dataPoints.length}`);
  console.log(`  page_links: ${linkRows.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
