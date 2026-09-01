# CDN monitoring ops

**Shipped:** 2026-09-02  
**Runbook:** [r2-cdn-monitoring.md](../ops/r2-cdn-monitoring.md)

## What shipped

- Weekly R2/CDN cache report: `scripts/ops/r2-cache-report.mjs` + `GET /api/cron/r2-cache-report`
- Daily CrUX monitor: `scripts/ops/crux-monitor.mjs` + `.github/workflows/crux-monitor.yml`
- Ops runbook with Cloudflare cache rules, budget alerts, and verification steps

## Verification

```bash
npm run ops:r2-cache-report
npm run ops:crux-monitor
curl -H "Authorization: Bearer $CRON_SECRET" https://useforgekit.dev/api/cron/r2-cache-report
```
