# Indexation week 4 — 2026-09-08

**Week of:** 2026-09-08  
**Prior:** [indexation-week-3.md](./indexation-week-3.md) (137 indexed, 3.8% impression index)  
**Decision:** [indexation-week-4-decision.md](./indexation-week-4-decision.md) (due 2026-09-15)  
**Playbook:** [P0 Indexation Ops](../todo/monetization-pseo-compounding-implementation.md#p0-refinement-indexation-ops-playbook)  
**Mid-week snapshot:** 2026-09-04 ([indexation-log/2026-W36.md](./indexation-log/2026-W36.md))

**Gate:** Impression index **6.1%** (&lt;50%) — publish / paid / prune / corpus expansion remain **paused**.

---

## Track A — GSC Page Indexing (manual)

| indexed | discovered | crawled_not_indexed | raw_index_rate |
|---------|------------|---------------------|----------------|
| 137 (W3 last UI) | 928 (W3) | — | ~13% (W3) |

*Re-pull Page Indexing counts in GSC UI before the 2026-09-15 decision; CLI cannot replace the Coverage report.*

## Track B — Impression index (28d)

| impression_index_rate | pages_w_impressions | clicks | impressions | published |
|-----------------------|---------------------|--------|-------------|-----------|
| **6.1%** | 61 | 0 | 232 | 1000 |

Source: `NODE_ENV=development npm run pseo:gsc` / `pseo:weekly-log` 2026-09-04. WoW: 3.8% → 6.1% (+2.3pp); pages w/ impressions 38 → 61.

## Track C — URL Inspection

| inspected | PASS | pass_pct | crawled_not_indexed (inspected) | coverage_pct_of_corpus |
|-----------|------|----------|--------------------------------|------------------------|
| 10 | 9 | 90.0% | — | 0.9% of published |

Triage sample (2026-09-04): PASS — `/comparisons/puppeteer-vs-forgekit`, `/best-api/screenshot-api/nodejs`, `/pdf/html-to-pdf`, `/alternatives/puppeteer`, `/screenshots/google-com`, `/qr-codes/event-ticket`. NEUTRAL (unknown) — `/integrations/nextjs`, `/workflows/screenshot-to-slack`.

## Track D — Link density (T0 spokes)

Run: `npm run pseo:link-density` (2026-09-04)

| avg_inbound | spokes_below_3 | spokes_below_8 | worst_spoke | inbound |
|-------------|----------------|----------------|-------------|---------|
| 4.1 | **109** | 197 | `/pdf/html-to-pdf` (+ many integrations) | 0 |

`npm run pseo:orphan-check` fails with 109 T0 spokes &lt;3 inbound (integrations/pdf/alternatives dominate). Gate does not unlock from this; note for link-density follow-up after indexation ramp.

## Track E — Screenshot tail

| tail_published | tail_in_sitemap | tail_linked_from_commercial | pass |
|----------------|-----------------|----------------------------|------|
| head-only hubs | excluded | n/a | pass (isolation shipped) |

## Hub indexing this week

Strict 15-URL list — request via GSC URL Inspection UI (~10/day).

### Round progress (2026-09-04)

| # | URL | Status |
|---|-----|--------|
| 1 | `https://useforgekit.dev/` | pending — request next |
| 2 | `https://useforgekit.dev/docs` | pending — request next |
| 3 | `https://useforgekit.dev/comparisons` | pending — request next |
| 4 | `https://useforgekit.dev/best-api` | pending — request next |
| 5 | `https://useforgekit.dev/alternatives` | pending — request next |
| 6 | `https://useforgekit.dev/integrations` | pending — request next |
| 7 | `https://useforgekit.dev/workflows` | pending — request next |
| 8 | `https://useforgekit.dev/pdf/html-to-pdf` | pending (PASS in triage; still request if not in Inspection queue) |
| 9 | `https://useforgekit.dev/comparisons/puppeteer-vs-forgekit` | pending (PASS / recently crawled) |
| 10 | `https://useforgekit.dev/alternatives/puppeteer` | pending |
| 11 | `https://useforgekit.dev/comparisons/playwright-vs-forgekit` | pending |
| 12 | `https://useforgekit.dev/comparisons/browserless-vs-forgekit` | pending |
| 13 | `https://useforgekit.dev/best-api/screenshot-api/nodejs` | pending (PASS in triage) |
| 14 | `https://useforgekit.dev/integrations/nextjs` | **priority** — NEUTRAL / unknown to Google |
| 15 | `https://useforgekit.dev/tools/screenshot` | pending |

**Next batch for you (today / tomorrow, ~10):** #1–#7 hubs + #14 `/integrations/nextjs` + #8–#9 if quota remains.

Deprioritized: `/privacy`, `/terms`, screenshot tail.

## Engineering shipped (W4)

- [x] Screenshot tail isolation — head-only hubs (`getScreenshotHeadTargets`)
- [x] Real link graph CI (`orphan-check.ts`, `pseo:link-density`)
- [x] URL Inspection priority: `best_api`, `pdf`, `integration`
- [x] Benchmark jitter halted (awaiting P3-E CI)
- [x] CommercialDiscoveryLinks 10+10+6; link density pass

## WoW delta

- Discovered Δ: TBD (needs GSC UI Coverage refresh)
- Impression index Δ: **+2.3pp** (3.8% → 6.1%)
- Indexed Δ: TBD (UI); pages w/ impressions **+23** (38 → 61)

## Notes

- Mid-week CLI pack 2026-09-04 with `NODE_ENV=development` (file-path GSC SA).
- Full auto log: [indexation-log/2026-W36.md](./indexation-log/2026-W36.md)
- Do **not** unlock publish before decision memo on 2026-09-15 unless impression index ≥50%.
