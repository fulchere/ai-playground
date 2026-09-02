# Indexation week 4 decision — prune prep + publish gate check

**Decision date:** week of 2026-09-15  
**Baseline:** [indexation-week-3.md](./indexation-week-3.md)  
**Playbook:** [P0 Indexation Ops](../todo/monetization-pseo-compounding-implementation.md#p0-refinement-indexation-ops-playbook) §6.1

---

## Inputs (fill before decision)

| Metric | W3 | W4 | W4 target |
|--------|----|----|-----------|
| Page Indexing: indexed | 137 | | 180–220 |
| Discovered — not indexed | 928 | | 850–900 (decreasing) |
| Crawled — not indexed | 2 | | <5% of inspected |
| Impression index rate | 3.8% | | 5–8% |
| URL Inspection coverage | TBD | | ≥10% corpus (~141 URLs) |
| T0 avg inbound links | TBD | | ≥3.0 |

## Decision tree (summary)

```
impression_index ≥ 50% + discovered flat/declining 2w → resume publish (25/day commercial)
impression_index ≥ 5% + discovered Δ ≥ −30 from W3 → on track for W8
impression_index < 5% → OFF TRACK — escalate contingency playbook (implementation plan §2)
prune pilot prep → NO-GO at W4 (needs ≥70%); dry-run only
```

Full tree: [implementation plan §6.1](../todo/monetization-pseo-compounding-implementation.md#61-week-4--2026-09-15-prune-prep--publish-gate-check)

## Go/no-go: prune pilot prep

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Impression index rate | ≥70% | | |
| True vs impression divergence | ≤20pp | | |
| Crawled-not-indexed spike | <5% of inspected | | |
| Commercial template index rate | ≥60% each | | |

**Decision:** [ ] GO prune pilot prep · [ ] NO-GO — continue indexation ops (expected NO-GO at W4)

If NO-GO: run `npm run pseo:prune` dry-run only; do not execute deletes/noindex batch.

## Go/no-go: publish cadence resume

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Impression index rate | ≥50% | | |
| Discovered count trend | Flat or declining 2 weeks | | |

**Decision:** [ ] Resume commercial-only publish (25/day) · [ ] Stay paused

## Actions if publish GO

1. Confirm `npm run cron:test -- pseo-publish --prod` returns `paused: false`, `batchLimit: 25`
2. Frozen templates remain excluded: `screenshot`, `qr`

## Actions if NO-GO (expected)

1. Continue hub manual indexing ([15-URL priority list](../todo/monetization-pseo-compounding-implementation.md#3-hub-indexing-priority-list--exact-15-urls-strict-order))
2. Run link density audit + screenshot tail checklist (playbook §4–§5)
3. If discovered flat: contingency ladder (playbook §2)
4. Revisit [indexation-week-8-decision.md](./indexation-week-8-decision.md) for corpus expansion gate

## Sign-off

- [ ] GSC segment table reviewed (`/dashboard/pseo`)
- [ ] No canonical mismatch regression
- [ ] Publish worker cadence matches pilot gate
- [ ] Hold gates documented in [indexation-gates.md](./indexation-gates.md)
