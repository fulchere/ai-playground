# Indexation ops runbook

Weekly dual-track monitoring after full corpus publish (1,411 pages). See plan: dual-track GSC impressions + URL Inspection.

**Detailed playbook:** [P0 Indexation Ops](../todo/monetization-pseo-compounding-implementation.md#p0-refinement-indexation-ops-playbook) — Monday checklist, contingency ladder, hub priority list, link-density audit, W4/W8/W12 decision trees.

## Schedule

| Week | Log file | Decision |
|------|----------|----------|
| 1 | [indexation-week-1.md](./indexation-week-1.md) | Baseline |
| 2 | [indexation-week-2.md](./indexation-week-2.md) | Monitor |
| 3 | [indexation-week-3.md](./indexation-week-3.md) | First indexed pages (137) |
| 4 | [indexation-week-4.md](./indexation-week-4.md) / [indexation-week-4-decision.md](./indexation-week-4-decision.md) | Prune prep + publish gate (2026-09-15) |
| 5–7 | `indexation-week-N.md` | Monitor |
| 8 | [indexation-week-8-decision.md](./indexation-week-8-decision.md) | Corpus expansion / P1 parallel (2026-10-13) |
| 12 | [indexation-gates.md](./indexation-gates.md) | 50% publish gate (2026-11-10) |

## Weekly checklist

See [P0 Indexation Ops §1](../todo/monetization-pseo-compounding-implementation.md#1-weekly-ops-checklist-every-monday-45-min). Summary:

1. GSC Page Indexing (manual) → log in `indexation-week-N.md`
2. `npm run pseo:weekly-log`, `npm run pseo:gsc`, `npm run cron:test -- pseo-gsc --prod` — GSC regression GHA runs automatically Mondays (`pseo-gsc-weekly.yml`); review artifact if red
3. `npm run pseo:url-triage`, `npm run pseo:orphan-check`, link-density audit
4. `/dashboard/pseo` — PilotGateBadge, segment table, URL Inspection panel
5. Supabase SQL — inspection coverage, discovered-queue composition
6. Manual hub indexing (~10/day, [priority list](../todo/monetization-pseo-compounding-implementation.md#3-hub-indexing-priority-list--exact-15-urls-strict-order))
7. **Active holds:** [indexation-gates.md](./indexation-gates.md)
8. **Directory authority:** [directory-submissions-indexation.md](./directory-submissions-indexation.md)
9. **Bing IndexNow receipts:** [bing-webmaster-indexnow-checklist.md](./bing-webmaster-indexnow-checklist.md)
10. **Do not:** prune execute, staged seed, paid ads until gates pass

## Asset / CDN monitoring

See [r2-cdn-monitoring.md](./r2-cdn-monitoring.md) for free-tier Cloudflare CDN setup (no paid add-ons).

## Evidence Packs

- [evidence-keys.md](./evidence-keys.md) — Ed25519 + TSA + Browserless + smoke
- [evidence-tsa.md](./evidence-tsa.md) — DigiCert TSA ops / fail-closed
- [evidence-retention.md](./evidence-retention.md) — purge cron + tombstones
- [evidence-support-macro.md](./evidence-support-macro.md) — support canned reply
- [evidence-margin-estimate.md](./evidence-margin-estimate.md) — COGS sketch
- [evidence-counsel-checklist.md](./evidence-counsel-checklist.md) — ToS / counsel review
- [evidence-wacz-decision.md](./evidence-wacz-decision.md) — WACZ go/no-go (defer)
- [evidence-design-partners.md](./evidence-design-partners.md) — partner recruitment
- Postman: [../postman/forgekit-evidence-packs.postman_collection.json](../postman/forgekit-evidence-packs.postman_collection.json)

## Gate thresholds

| Metric | Threshold | Action |
|--------|-----------|--------|
| Impression index rate | <50% | Publish paused |
| Impression index rate | 50–70% | Reduced cadence (25/day) |
| Impression index rate | ≥70% | Unlock prune pilot prep |
| Impression index rate | ≥80% | Unlock i18n eval planning |
| True vs impression divergence | >20pp | Flag in decision log |
