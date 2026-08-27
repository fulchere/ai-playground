# x402 Agent Payments

**Shipped:** 2026-08-26 (expanded dual-rail 2026-08-26)  
**Protocol:** [x402](https://x402.org) via [`@x402/next`](https://www.npmjs.com/package/@x402/next)

## What shipped

Real facilitator verify/settle via `@x402/next`. **All product routes** support dual-path: API key → credits, else x402.

| Surface | Behavior |
|--------|----------|
| All `/api/v1/*` product routes | API key → credits; else x402 (see [`prices.ts`](../../src/lib/x402/prices.ts)) |
| `GET /api`, `GET /api/v1` | Pure x402 discovery roots (scanner probes these for 402) |

Implementation:

- [`src/lib/x402/server.ts`](../../src/lib/x402/server.ts) — facilitator + `ExactEvmScheme` resource server
- [`src/lib/x402/with-paid-route.ts`](../../src/lib/x402/with-paid-route.ts) — dual-path wrapper around `withX402`
- [`src/lib/x402/prices.ts`](../../src/lib/x402/prices.ts) — canonical USDC price table
- Discovery: [`.well-known/agent.json`](../../src/app/.well-known/agent.json/route.ts) uses CAIP-2 `eip155:8453`

See also: [agent-api-opportunities.md](./agent-api-opportunities.md) for new endpoints.

## Env

| Var | Purpose |
|-----|---------|
| `X402_PAY_TO_ADDRESS` | Base wallet receiving USDC (**required**) |
| `X402_NETWORK` | Default `eip155:8453` (Base mainnet); Sepolia `eip155:84532` |
| `X402_FACILITATOR_URL` | Optional override |
| `CDP_API_KEY_ID` / `CDP_API_KEY_SECRET` | Coinbase CDP mainnet facilitator auth |

Facilitator selection:

1. Explicit `X402_FACILITATOR_URL` if set
2. Sepolia → `https://x402.org/facilitator`
3. CDP keys present → `https://api.cdp.coinbase.com/platform/v2/x402`
4. Else → `https://facilitator.payai.network` (mainnet, no CDP keys)

## Verify

```bash
curl -i "https://useforgekit.dev/api"
curl -i "https://useforgekit.dev/api/v1/qr?data=https://example.com"
# Expect HTTP 402 + PAYMENT-REQUIRED

curl -sS -X POST https://isitagentready.com/api/scan \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://useforgekit.dev"}'
# Expect checks.commerce.x402.status === "pass"  (verified 2026-08-26)
```

## Ops checklist

- [x] Set `X402_PAY_TO_ADDRESS` in `.env.local` + Vercel Production
- [ ] Optional: CDP keys for Coinbase facilitator settlement
- [ ] Redeploy after shipping new dual-rail routes
- [x] isitagentready `checks.commerce.x402.status === "pass"` (on `/api` discovery)
