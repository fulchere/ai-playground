# CDN setup ops

**Shipped:** 2026-09-02  
**Runbook:** [r2-cdn-monitoring.md](../ops/r2-cdn-monitoring.md)

## What shipped

- Ops runbook for **free-tier** Cloudflare: R2 custom domain, Smart Tiered Cache, cache rules, HTTP/3
- Daily CrUX monitor (free API): `scripts/ops/crux-monitor.mjs` + `.github/workflows/crux-monitor.yml`

## Verification

```bash
npm run ops:crux-monitor
curl -sI "https://cdn.useforgekit.dev/" | grep -i cf-cache-status
```
