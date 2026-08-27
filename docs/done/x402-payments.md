# x402 Agent Payments

**Shipped:** 2026-08-26  
**Protocol:** [x402](https://x402.org) via [`@x402/next`](https://www.npmjs.com/package/@x402/next)

## What shipped

Replaced the previous stub (any `PAYMENT-SIGNATURE` accepted) with real facilitator verify/settle.

| Surface | Behavior |
|--------|----------|
| `/api/v1/qr` | API key → credits; else x402 `$0.001` USDC |
| `/api/v1/og` | API key → credits; else x402 `$0.003` USDC |
| `GET /api`, `GET /api/v1` | Pure x402 discovery roots (scanner probes these for 402) |
| Screenshot / PDF | API key only (unchanged) |

Implementation:

- [`src/lib/x402/server.ts`](../../src/lib/x402/server.ts) — facilitator + `ExactEvmScheme` resource server
- [`src/lib/x402/with-paid-route.ts`](../../src/lib/x402/with-paid-route.ts) — dual-path wrapper around `withX402`
- Discovery: [`.well-known/agent.json`](../../src/app/.well-known/agent.json/route.ts) uses CAIP-2 `eip155:8453`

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

Local smoke (with `X402_PAY_TO_ADDRESS` set):

```bash
curl -i http://localhost:3000/api
# Expect: HTTP 402 + payment-required header (base64 PaymentRequired JSON)
```

After deploy with env set:

```bash
curl -i "https://useforgekit.dev/api"
curl -i "https://useforgekit.dev/api/v1/qr?data=https://example.com"
# Expect HTTP 402 + PAYMENT-REQUIRED

curl -sS -X POST https://isitagentready.com/api/scan \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://useforgekit.dev"}'
# Expect checks.commerce.x402.status === "pass"
```

**Note:** isitagentready probes `GET /api` and `GET /api/v1` for 402 (not only QR/OG).

## Ops checklist

- [ ] Set `X402_PAY_TO_ADDRESS` in `.env.local` + Vercel Production (your Base wallet)
- [ ] Optional: CDP keys for Coinbase facilitator settlement
- [ ] Redeploy after env sync (`npm run pseo:setup-vercel-env` then redeploy)
- [ ] Re-run isitagentready scan and confirm `checks.commerce.x402.status === "pass"`
