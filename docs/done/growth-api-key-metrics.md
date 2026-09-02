# Growth API key lifecycle metrics - Shipped

**Completed:** 2026-09-01  
**Plan:** API Key Creation & Usage Metrics on Growth Dashboard

## Summary

Extended `/dashboard/growth` with a full **API keys & activation** section: key creation/revocation trends, signup→key→first-call funnel, key health KPIs, usage by key type, and paginated recent key/activation tables.

Also fixed **Active API users** in the commerce overview to use `count(distinct user_id)` instead of summing per-operation unique user counts.

## What is tracked

| Signal | Source | Dashboard |
|--------|--------|-----------|
| Keys created / revoked | `api_keys.created_at`, `revoked_at` | KPI cards, keys-created chart |
| Auto vs manual keys | Heuristic (Default key within 5 min of signup) | Stacked bar on keys-created chart |
| Active / never-used / dormant keys | `api_keys.last_used_at`, `revoked_at` | KPI cards |
| Activation funnel | `profiles` + `api_keys` + `usage_events` | KPI cards, funnel velocity chart |
| First API calls over time | `min(usage_events.created_at)` per user | Activations chart |
| Usage by key type | `usage_events` ⋈ `api_keys.key_type` | Bar chart |
| Recent key creations | `api_keys` + `profiles.email` | Paginated table |
| Recent activations | First `usage_event` per user | Table with timing |
| Distinct active API users | `count(distinct user_id)` in window | Commerce overview fix |

## Key files

| Path | Purpose |
|------|---------|
| `supabase/migrations/20260901120000_growth_api_key_metrics.sql` | Indexes + 8 growth RPCs |
| `src/app/api/admin/growth/route.ts` | `apiKeys` payload, `distinctActiveUsers` |
| `src/components/dashboard/GrowthApiKeysPanel.tsx` | Main API keys section |
| `src/components/dashboard/GrowthRecentApiKeysTable.tsx` | Paginated key log |
| `src/components/dashboard/GrowthCommerceOverview.tsx` | Distinct active users fix |
| `src/components/dashboard/GrowthUserCharts.tsx` | Panel wiring, user metrics KPIs |

## Admin RPCs (service_role)

- `growth_api_keys_summary(p_days)`
- `growth_api_keys_created_over_time(p_days)`
- `growth_activation_funnel(p_days)`
- `growth_activations_over_time(p_days)`
- `growth_usage_by_key_type(p_days)`
- `growth_recent_api_keys(p_days, p_limit, p_offset)`
- `growth_recent_api_keys_count(p_days)`
- `growth_recent_activations(p_days, p_limit)`

## Apply migration

```bash
supabase db push
```

## Verification

```bash
npm run typecheck

# RPC spot-checks (after applying perf migration)
select * from growth_api_keys_summary(1);
select * from growth_activation_funnel(1);
select * from growth_recent_activations(1, 25);

# Admin API (requires admin session cookie)
curl -s "/api/admin/growth?days=1" | jq '.apiKeys.summary, .apiKeys.funnel, .summary.distinctActiveUsers'
curl -s "/api/admin/growth/visits?days=1&visitOffset=0" | jq '.total, .rows | length'
curl -s "/api/admin/growth/api-keys?days=1&keyOffset=0" | jq '.recent.total, .recentActivations | length'
```

Performance fix: `20260902210000_growth_api_key_metrics_perf.sql` scopes cohort scans, batches main route RPCs, and lazy-loads visit/key tables via sub-endpoints.

## Related

- [Growth API + x402 commerce metrics](./growth-api-commerce-metrics.md)
