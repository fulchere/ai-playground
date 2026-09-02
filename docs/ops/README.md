# Indexation ops runbook

Weekly dual-track monitoring after full corpus publish (1,411 pages). See plan: dual-track GSC impressions + URL Inspection.

## Schedule

| Week | Log file | Decision |
|------|----------|----------|
| 1 | [indexation-week-1.md](./indexation-week-1.md) | Baseline |
| 2 | [indexation-week-2.md](./indexation-week-2.md) | Monitor |
| 3 | [indexation-week-3.md](./indexation-week-3.md) | First indexed pages (137) |
| 4 | [indexation-week-4-decision.md](./indexation-week-4-decision.md) | Prune pilot prep go/no-go |
| 5–7 | `indexation-week-N.md` | Monitor |
| 8 | [../done/indexation-week-8-decision.md](../done/indexation-week-8-decision.md) | Corpus expansion / i18n go/no-go |

## Weekly checklist

1. `/dashboard/pseo` - PilotGateBadge, segment table, URL Inspection panel
2. `npm run pseo:gsc` - capture JSON (requires `GOOGLE_SERVICE_ACCOUNT_JSON`)
3. `npm run pseo:weekly-log` - markdown snapshot for ops logs
4. `npm run pseo:url-triage` - per-template URL Inspection samples
5. SQL: inspection rotation coverage (see week-1 log)
6. **Active holds:** [indexation-gates.md](./indexation-gates.md)
7. **Directory authority:** [directory-submissions-indexation.md](./directory-submissions-indexation.md)
8. **Bing IndexNow receipts:** [bing-webmaster-indexnow-checklist.md](./bing-webmaster-indexnow-checklist.md)
9. **Do not:** prune execute, staged seed, paid ads until gates pass

## Asset / CDN monitoring

See [r2-cdn-monitoring.md](./r2-cdn-monitoring.md) for free-tier Cloudflare CDN setup (no paid add-ons).

## Gate thresholds

| Metric | Threshold | Action |
|--------|-----------|--------|
| Impression index rate | <50% | Publish paused |
| Impression index rate | 50–70% | Reduced cadence (25/day) |
| Impression index rate | ≥70% | Unlock prune pilot prep |
| Impression index rate | ≥80% | Unlock i18n eval planning |
| True vs impression divergence | >20pp | Flag in decision log |
