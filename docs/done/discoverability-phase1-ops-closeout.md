# Discoverability Phase 1 — ops closeout

**Shipped:** 2026-09-04  
**Parent:** [discoverability-phase1.md](./discoverability-phase1.md) · [cdp-bazaar-indexing.md](./cdp-bazaar-indexing.md)

Closes the Phase 1 **ops remainder** that lived in `docs/todo/discoverability-phase1.md`.

## Closed

| Item | Evidence |
|------|----------|
| Vercel Web Analytics | Live traffic (68 visitors / 364 pageviews, 2026-08-26→09-05); `<Analytics />` in layout |
| `VERCEL_AUTOMATION_BYPASS_SECRET` (Production) | Env present; `Accept: text/markdown` → `text/markdown` |
| Preflight scripts | `./scripts/discovery/verify-phase1-gates.sh` 6/6; `npm run discovery:verify-bazaar` 5/5 |
| isitagentready | Level 5; markdown negotiation pass |
| Show HN draft | [show-hn-draft.md](../ops/show-hn-draft.md) copy-ready |

## Mid-week indexation cadence (same day)

Not a phase exit — ongoing under &lt;50% gate:

- [indexation-log/2026-W36.md](../ops/indexation-log/2026-W36.md)
- [indexation-week-4.md](../ops/indexation-week-4.md) — impression index **6.1%**; hub 15-URL batch pending GSC UI

## Human follow-ups (stay in ops, not todo Phase 1)

1. GSC URL Inspection — next ~10 URLs from week-4 hub table
2. Publish Show HN (Tue–Thu 8–10 AM PT) from draft
3. Optional: mirror bypass secret to Preview env
4. Deferred directories — [discoverability-backlog.md](../todo/discoverability-backlog.md)

## Verification

```bash
./scripts/discovery/verify-phase1-gates.sh
npm run discovery:verify-bazaar
curl -sI -H 'Accept: text/markdown' https://useforgekit.dev/ | grep -i content-type
```
