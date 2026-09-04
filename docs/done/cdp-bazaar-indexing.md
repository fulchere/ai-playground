# CDP Bazaar indexing (ops)

**Date:** 2026-09-04  
**Runbook:** [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md)  
**Engineering precursor:** [discoverability-phase0.md](./discoverability-phase0.md) (Bazaar extension + per-route discovery)

## Shipped

- Funded CDP payer wallet `0x0dE60910cc9c2f0C30dbC45307ea88aBD999b871` with USDC on Base
- Confirmed prod: `CDP_API_KEY_ID` / `CDP_API_KEY_SECRET` set; `X402_FACILITATOR_URL` unset (CDP facilitator)
- Floored x402 prices at **$0.001** (CDP `amount_too_low` minimum) in `src/lib/x402/prices.ts`
- `serverExternalPackages: ["@x402/extensions"]` so Vercel serverless resolves `@x402/next`’s dynamic Bazaar import
- Prod settlements: `FORGEKIT_URL=https://useforgekit.dev npm run discovery:settle-bazaar` (all 11 routes)
- Verify green: `npm run discovery:verify-bazaar` (merchant catalog + discovery search)
- Merchant catalog lists **all 11** paid routes under payTo `0xE0E1…ad0f`

## Verification

```bash
npm run discovery:verify-bazaar
curl -s "https://api.cdp.coinbase.com/platform/v2/x402/discovery/merchant?payTo=0xE0E1a153f1A6196c101e286975E2a00E67E6ad0f&limit=20" \
  | jq '{total: .pagination.total, resources: [.resources[].resource]}'
```

Expect: verify **5/5**; merchant `total` **11**.

## Notes

- Self-test settlements use payer `0x0dE6…b871` — treat as noise vs organic agent traffic
- `x402_events` does not store payer address yet; on-chain/CDP payer is the split signal
- Day 0 for ship-verify metrics clock: **2026-09-04** (Bazaar + MCP Registry both live)

## Follow-ups (not blockers)

- Optional x402-list manual submit (auto-import should accelerate)
- Vercel Web Analytics + markdown L4 bypass secret — **closed 2026-09-04** ([ops closeout](./discoverability-phase1-ops-closeout.md)); Show HN draft ready
