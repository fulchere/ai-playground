# Show HN dataset (Algolia chronological sample)

**Shipped:** 2026-09-01  
**Source:** HN Show monetization research — unbiased market sizing for GTM decisions

## What shipped

### Fetch script

[`scripts/fetch-hn-show-dataset.mjs`](../../scripts/fetch-hn-show-dataset.mjs) — uses Algolia `search_by_date` with daily windows to avoid the 1,000-hit relevance cap of `/search`.

```bash
npm run hn:fetch-dataset
# Optional: --months 6 --out data/hn-show
```

### Committed sample (12 months)

| Artifact | Path |
|----------|------|
| JSON | `data/hn-show/show-hn-dataset.json` |
| CSV | `data/hn-show/show-hn-dataset.csv` |
| README | `data/hn-show/README.md` |

**Snapshot (2026-09-01):** 44,652 records, avg score 8.5, working rate 4.4% (30+ pts or 20+ comments).

## Methodology

- Chronological daily windows via `/api/v1/search_by_date`
- Tags filter: `show_hn`
- Dedup by `objectID`; flags days truncated at 1,000 hits

Earlier relevance-ranked samples (~24k records) inflated avg scores ~3× — do not use for quantitative GTM decisions.

## Verify

```bash
npm run hn:fetch-dataset -- --months 1 --out /tmp/hn-test   # smoke test
wc -l data/hn-show/show-hn-dataset.csv
```

## Research outcomes (qualitative)

Held across agent audits; informs [`gtm-messaging-pivot.md`](./gtm-messaging-pivot.md):

- OSS + hosted upsell works on HN; generic "API platform" positioning fails
- MCP and x402 launches get limited Show HN traction as primary narrative
- Screenshot/PDF "without Puppeteer" is a valid pain-point wedge

Refresh weekly or before major GTM decisions.
