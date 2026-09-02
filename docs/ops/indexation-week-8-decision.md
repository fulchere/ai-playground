# Indexation week 8 decision — corpus expansion gate + P1 parallel

**Decision date:** week of 2026-10-13  
**Baseline:** [indexation-week-4-decision.md](./indexation-week-4-decision.md)  
**Playbook:** [P0 Indexation Ops](../todo/monetization-pseo-compounding-implementation.md#p0-refinement-indexation-ops-playbook) §6.2

---

## Inputs (fill before decision)

| Metric | W4 | W8 | W8 target |
|--------|----|----|-----------|
| Impression index rate | | | 25–35% |
| Page Indexing: indexed | | | 400–500 |
| Discovered — not indexed | | | 500–650 |
| T0 indexed (40% of 217 spokes) | | | ≥87 |
| T0 avg inbound links | | | ≥3.0 |
| URL Inspection coverage | | | ≥50% corpus (~705 URLs) |

## Decision tree (summary)

```
impression_index ≥ 50% → PASS 50% gate; resume publish 25/day; begin P3 corpus expansion planning
impression_index ≥ 25% → begin P1 parallel (ToolShell on top 4 alternatives + 4 comparisons); publish stays paused until 50%
impression_index < 25% → P1 blocked; all engineering on P0
discovered ≥ 800 → mandatory contingency ladder (playbook §2)
prune execute → NO-GO (needs ≥70%); dry-run only
```

Full tree: [implementation plan §6.2](../todo/monetization-pseo-compounding-implementation.md#62-week-8--2026-10-13-corpus-expansion-gate--p1-parallel-start)

## Go/no-go: 50% publish gate

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Impression index rate | ≥50% | | |
| Discovered count trend | Flat or declining 2 weeks | | |

**Decision:** [ ] PASS 50% gate — resume publish · [ ] Stay paused until W12

## Go/no-go: P1 ToolShell parallel

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Impression index rate | ≥25% | | |
| T0 avg inbound | ≥3 | | |

**Decision:** [ ] Begin P1 parallel (8 pages) · [ ] P1 blocked

## Go/no-go: P3 corpus expansion planning

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Impression index rate | ≥50% | | |
| Discovered count | ≤650 | | |

**Decision:** [ ] Begin P3 planning · [ ] Hold — indexation not ready

## Actions if contingency triggered (discovered ≥ 800 or impression < 15%)

1. Execute full contingency ladder — [playbook §2](../todo/monetization-pseo-compounding-implementation.md#2-contingency-playbook--discovered-count-not-decreasing-by-w8)
2. Raise `PRIORITY_INSPECT_CAP` to 100 if coverage < 50%
3. PR to `links.ts` + `CommercialDiscoveryLinks.tsx` if T0 avg inbound < 3

## Actions if on track

1. Hub indexing round 2 (playbook §3, days 16–30)
2. Continue weekly Monday checklist (playbook §1)
3. Schedule [week 12 decision](./indexation-gates.md) review for 2026-11-10

## Sign-off

- [ ] GSC segment table reviewed (`/dashboard/pseo`)
- [ ] Contingency ladder status documented if triggered
- [ ] Hold gates updated in [indexation-gates.md](./indexation-gates.md)
