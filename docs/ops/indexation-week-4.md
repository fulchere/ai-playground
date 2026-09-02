# Indexation week 4 — 2026-09-08

**Week of:** 2026-09-08  
**Prior:** [indexation-week-3.md](./indexation-week-3.md) (137 indexed, 3.8% impression index)  
**Decision:** [indexation-week-4-decision.md](./indexation-week-4-decision.md) (due 2026-09-15)  
**Playbook:** [P0 Indexation Ops](../todo/monetization-pseo-compounding-implementation.md#p0-refinement-indexation-ops-playbook)

---

## Track A — GSC Page Indexing (manual)

| indexed | discovered | crawled_not_indexed | raw_index_rate |
|---------|------------|---------------------|----------------|
| | | | |

## Track B — Impression index (28d)

| impression_index_rate | pages_w_impressions | clicks | impressions | published |
|-----------------------|---------------------|--------|-------------|-----------|
| | | | | |

## Track C — URL Inspection

| inspected | PASS | pass_pct | crawled_not_indexed (inspected) | coverage_pct_of_corpus |
|-----------|------|----------|--------------------------------|------------------------|
| | | | | |

## Track D — Link density (T0 spokes)

Run: `npm run pseo:link-density`

| avg_inbound | spokes_below_3 | spokes_below_8 | worst_spoke | inbound |
|-------------|----------------|----------------|-------------|---------|
| | | | | |

## Track E — Screenshot tail

| tail_published | tail_in_sitemap | tail_linked_from_commercial | pass |
|----------------|-----------------|----------------------------|------|
| | | | |

## Hub indexing this week

- [ ] Day 1: `https://useforgekit.dev/` (homepage)
- [ ] Day 2: `https://useforgekit.dev/docs`
- [ ] Day 3: `https://useforgekit.dev/comparisons`
- [ ] Day 4: `https://useforgekit.dev/best-api`
- [ ] Day 5: `https://useforgekit.dev/alternatives`
- [ ] Day 6: `https://useforgekit.dev/integrations`
- [ ] Day 7: `https://useforgekit.dev/workflows`

## Engineering shipped (W4)

- [x] Screenshot tail isolation — head-only hubs (`getScreenshotHeadTargets`)
- [x] Real link graph CI (`orphan-check.ts`, `pseo:link-density`)
- [x] URL Inspection priority: `best_api`, `pdf`, `integration`
- [x] Benchmark jitter halted (awaiting P3-E CI)
- [x] CommercialDiscoveryLinks 10+10+6; link density pass

## WoW delta

- Discovered Δ: ___ (target: negative by W4+)
- Impression index Δ: ___pp
- Indexed Δ: ___

## Notes

<!-- Monday checklist output from `npm run pseo:weekly-log` -->
