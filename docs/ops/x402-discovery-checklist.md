# x402 Bazaar discovery checklist (Phase 0C)

Verified Aug 2026 via [x402 Bazaar research](615b8f54-b38a-4d35-bafa-ddb883ae1784).

**Live status:** ForgeKit returns valid x402 402s with Bazaar metadata. **All 11 routes indexed on CDP Bazaar** (2026-09-04) — [cdp-bazaar-indexing.md](../done/cdp-bazaar-indexing.md). Re-settle periodically (30-day inactivity removes listings).

**Code fix (2026-08-29):** `withPaidRoute` now registers the real path (not `*`) so CDP validate passes `bazaar.routeTemplate.matches_resource`.

---

## Prerequisites

| Item | Status |
|------|--------|
| `npm i @x402/extensions@^2.23.0` (match `@x402/core` version) | [x] |
| `CDP_API_KEY_ID` + `CDP_API_KEY_SECRET` in Vercel prod | [x] |
| `CDP_WALLET_SECRET` in local `.env.local` (buyer script only) | [x] |
| `X402_FACILITATOR_URL` **unset** in prod (PayAI does NOT index to CDP Bazaar) | [x] verified 2026-09-04 |
| `X402_PAY_TO_ADDRESS` + `X402_NETWORK=eip155:8453` | ✅ set |

---

## Code changes

### 1. `src/lib/x402/server.ts`

```typescript
import { bazaarResourceServerExtension } from "@x402/extensions/bazaar";

cachedServer = new x402ResourceServer(facilitator)
  .register(network, new ExactEvmScheme())
  .registerExtension(bazaarResourceServerExtension);
```

Extend `x402RouteConfig()` to accept optional `discovery`, `serviceName`, `tags`, `iconUrl` and spread `declareDiscoveryExtension()` into `extensions`.

**Note:** Metadata is **per-route**, not global. `server.ts` only registers the extension.

### 2. `src/lib/x402/with-paid-route.ts`

Pass `discovery` through to `x402RouteConfig()`.

### 3. Per-route discovery metadata

Minimum viable (Phase 0C): **QR + OG** (~$0.004 USDC test cost).

Full discoverability: all 11 `withPaidRoute` endpoints.

Each route needs:
- `input` example + `inputSchema` (JSON Schema)
- `bodyType: "json"` for POST routes
- `output.example` recommended
- `description` ≤ 500 chars (CDP rejects longer)

---

## Indexing mechanics

| Surface | Source |
|---------|--------|
| CDP Bazaar | First **CDP settlement** per route (verify alone insufficient) |
| Agentic.market | Mirrors CDP Bazaar (no separate registration) |
| AgentKit `x402_discover` | CDP semantic search |
| x402-list.com | Auto-imports from Bazaar (`imported:bazaar`); manual submit optional |

**Timing:** Catalog 10–15 min after settlement; ranking updates up to 6 hr; **30-day inactivity removes listing**.

---

## Test plan (post-deploy)

### Step 1 - Pre-flight (no payment)

```bash
# CDP validate (free)
curl -X POST https://api.cdp.coinbase.com/platform/v2/x402/validate \
  -H "Content-Type: application/json" \
  -d '{"resource":"https://useforgekit.dev/api/v1/qr?data=https://example.com","method":"GET"}'
# Expect: valid: true, bazaarExtension: { found: true }
```

### Step 2 - Settle payments (CDP facilitator only)

Minimum: GET `/api/v1/qr` ($0.001) + POST `/api/v1/og` ($0.0015).

```bash
# 1. Create API key + wallet secret at https://portal.cdp.coinbase.com
# 2. Add to .env.local: CDP_API_KEY_ID, CDP_API_KEY_SECRET, CDP_WALLET_SECRET
# 3. Sync API keys to Vercel prod: node scripts/setup-vercel-env.mjs
# 4. Redeploy, then:
npm run discovery:settle-bazaar
```

Check `PAYMENT-RESPONSE` header on settle - facilitator success indexes the route (~10–15 min).

### Step 3 - Poll catalog (10–15 min)

```bash
curl "https://api.cdp.coinbase.com/platform/v2/x402/discovery/search?query=forgekit&limit=5"
curl "https://agentic.market/v1/services/search?q=forgekit"
curl "https://x402-list.com/api/v1/services?q=forgekit"
```

### Step 4 - Optional manual x402-list submit

```bash
curl -X POST https://x402-list.com/api/v1/submit \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://useforgekit.dev",
    "email": "forgekitagentic@agentmail.to",
    "service_name": "ForgeKit",
    "description": "Screenshot, PDF, QR, OG image APIs for agents. Pay-per-call via x402.",
    "website_url": "https://useforgekit.dev/docs",
    "category": "Compute",
    "endpoints": ["GET /api/v1/qr", "POST /api/v1/og", "POST /api/v1/screenshot"]
  }'
```

Free on `useforgekit.dev`. Submit after `/.well-known/x402.json` ships.

---

## Corrections vs original plan

| Assumption | Reality |
|------------|---------|
| Bazaar metadata in `server.ts` only | Register extension in server; **declare per route** |
| PayAI facilitator indexes Bazaar | **No** - CDP facilitator required |
| `CDP_WALLET_SECRET` needed | **No** - ForgeKit uses manual `X402_PAY_TO_ADDRESS` |
| x402-list requires manual submit | Auto-imports from Bazaar; submit is optional accelerator |
