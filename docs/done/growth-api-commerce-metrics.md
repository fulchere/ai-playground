# Growth API + x402 commerce metrics - Shipped

**Completed:** 2026-08-27  
**Plan:** Growth dashboard: per-API + x402 commerce metrics

## Summary

Expanded `/dashboard/growth` into a full API commerce dashboard. Admin nav label is **Usage metrics** (first item in sidebar). Route unchanged.

Tracks:

- **API-key path** - `usage_events` via existing `recordUsage()` (calls, credits, unique users per operation)
- **x402 path (self-logged v1)** - new `x402_events` table for `challenge` (HTTP 402), `settled` (2xx after payment), and `failed` (verify/settle errors)

## What is tracked

| Signal | Source | Dashboard |
|--------|--------|-----------|
| API-key calls, credits, unique users | `usage_events` | Catalog table, commerce overview, time series |
| x402 402 challenges | `x402_events` (`event_type = challenge`) | x402 funnel, catalog conv % |
| x402 settlements + USDC | `x402_events` (`event_type = settled`, `amount_usdc_micro`) | KPIs, USDC charts, recent settlements |
| x402 failures | `x402_events` (`event_type = failed`) | Funnel card |
| Discovery challenges | `operation = discovery` on `/api`, `/api/v1` | x402 discovery split |
| Lifetime calls by operation | `public_stats.by_operation` | Commerce overview |
| Screenshot/PDF job health | `render_jobs` | Render jobs panel (summary cards, error breakdown, recent failures) |

## What is **not** tracked (v1)

- Payer wallet addresses
- On-chain transaction hashes
- Coinbase CDP facilitator reconciliation
- Stripe MRR (billing portal remains separate)

## Key files

| Path | Purpose |
|------|---------|
| `src/lib/api/catalog.ts` | Single registry: 11 operations + labels, endpoints, credit/x402 prices |
| `src/lib/commerce/log-x402-event.ts` | `logX402Event()` via Next.js `after()` |
| `src/lib/x402/with-paid-route.ts` | Logs challenge/settled/failed on product routes |
| `src/lib/x402/with-x402-only.ts` | Logs discovery challenges |
| `supabase/migrations/20260829000000_x402_commerce_metrics.sql` | `x402_events` + growth RPCs |
| `supabase/migrations/20260831200000_render_jobs_failures.sql` | Failed render job RPCs |
| `supabase/migrations/20260905140000_render_jobs_exclude_synthetic_failures.sql` | Failure RPCs exclude `example-saas.io` padding noise |
| `src/app/api/admin/growth/route.ts` | Extended admin API response |
| `src/components/dashboard/GrowthCommerceOverview.tsx` | Commerce KPI row |
| `src/components/dashboard/GrowthApiCatalogTable.tsx` | Full 11-operation catalog table |
| `src/components/dashboard/GrowthX402Panel.tsx` | x402 funnel, charts, recent settlements |
| `src/components/dashboard/GrowthApiTimeSeries.tsx` | Stacked daily calls (API-key vs x402) |
| `src/components/dashboard/GrowthRenderJobs.tsx` | Screenshot/PDF job stats, error breakdown, recent failures |

## Admin RPCs (service_role)

- `growth_api_key_metrics(p_days)`
- `growth_x402_summary(p_days)`
- `growth_x402_by_operation(p_days)`
- `growth_x402_over_time(p_days)`
- `growth_api_calls_over_time(p_days)`
- `growth_x402_recent(p_limit)`
- `growth_render_jobs_summary(p_days)`
- `growth_render_jobs_recent_failures(p_days, p_limit)`
- `growth_render_jobs_error_breakdown(p_days)`

## Apply migration

```bash
supabase db push
```

## Verification

```bash
# Typecheck
npm run typecheck

# Trigger x402 challenge (no payment) - expect x402_events row with event_type=challenge
curl -i "http://localhost:3000/api/v1/qr?data=test"

# Admin API (requires admin session cookie)
curl -s "/api/admin/growth?days=30" | jq '.catalogMetrics | length, .x402.summary'

# SQL spot-check
select event_type, count(*) from x402_events group by 1;
select * from growth_x402_summary(30);
select * from growth_render_jobs_error_breakdown(30);
select * from growth_render_jobs_recent_failures(30, 10);
```

## Production

After deploy + migration, confirm `/dashboard/growth` shows commerce overview, catalog table, x402 panel, and render job failure tables when failed jobs exist in the selected window.

See also [growth-api-key-metrics.md](./growth-api-key-metrics.md) for API key lifecycle metrics on the same dashboard.
