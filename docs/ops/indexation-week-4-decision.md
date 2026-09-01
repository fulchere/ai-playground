# Indexation week 4 decision - prune pilot go/no-go

**Decision date:** TBD (week of 2026-09-29)  
**Baseline:** [indexation-week-3.md](./indexation-week-3.md)

---

## Inputs (fill before decision)

| Metric | W3 | W4 | Target |
|--------|----|----|--------|
| Page Indexing: indexed | 137 | | 250+ |
| Discovered — not indexed | 928 | | Decreasing |
| Crawled — not indexed | 2 | | <10 |
| Impression index rate | TBD | | >5% |
| URL Inspection coverage | TBD | | ≥50% corpus |
| T0 template index rate (comparison/best_api/pdf) | TBD | | ≥40% |

## Go/no-go: prune pilot prep

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Impression index rate | ≥70% | | |
| True vs impression divergence | ≤20pp | | |
| Crawled-not-indexed spike | <5% of inspected | | |
| Commercial template index rate | ≥60% each | | |

**Decision:** [ ] GO prune pilot prep · [ ] NO-GO — continue indexation ops

If NO-GO: run `npm run pseo:prune` dry-run only; do not execute deletes/noindex batch.

## Go/no-go: publish cadence resume

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Impression index rate | ≥50% | | |
| Discovered count trend | Flat or declining 2 weeks | | |

**Decision:** [ ] Resume commercial-only publish (25–30/week) · [ ] Stay paused

## Actions if GO

1. Run `npm run pseo:prune` dry-run; review segment-level candidates
2. Document bottom-quartile templates for enrichment (not deletion yet)
3. Plan Q1 prune execute only after ≥70% gate

## Actions if NO-GO

1. Continue hub manual indexing + internal link pass
2. Scale URL Inspection to full 1,500/day quota if coverage <50%
3. Revisit week 8 decision doc for corpus expansion

## Sign-off

- [ ] GSC segment table reviewed (`/dashboard/pseo`)
- [ ] No canonical mismatch regression
- [ ] Publish worker cadence matches pilot gate
- [ ] Hold gates documented in [indexation-gates.md](./indexation-gates.md)
