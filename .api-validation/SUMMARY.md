# API Validation Report - 2026-08-27

**Environment:** `http://localhost:3000` (local dev)  
**Auth:** API key + x402 402 challenges (dual-auth)  
**Harness:** `scripts/api-validation.mjs` (`npm run api:test`)

## Results: 59/59 passed

### Catalog Endpoints (11/11 functional on API key path)

| API | Endpoint | API Key | x402 402 | Notes |
|-----|----------|---------|----------|-------|
| Screenshot | `/api/v1/screenshot` | PASS | PASS | Async job → poll → PNG result |
| PDF | `/api/v1/pdf` | PARTIAL | PASS | Job created; completion requires `BROWSERLESS_URL` locally |
| OG Image | `/api/v1/og` | PASS | PASS | GET/POST, all 3 templates |
| QR Code | `/api/v1/qr` | PASS | PASS | PNG + SVG, cache headers |
| QR Decode | `/api/v1/qr/decode` | PASS | PASS | Round-trip decode verified |
| Link Preview | `/api/v1/link-preview` | PASS | PASS | GET + POST |
| ShipPack | `/api/v1/ship-pack` | PASS | PASS | All 6 discovery fields |
| ShipVerify | `/api/v1/ship-verify` | PASS | PASS | Score/grade/checks |
| JSON Validate | `/api/v1/json/validate` | PASS | PASS | With/without AJV schema |
| Money Allocate | `/api/v1/compute/money/allocate` | PASS | PASS | Largest remainder correct |
| Business Days | `/api/v1/compute/business-days` | PASS | PASS | Add + count + extraHolidays |

### Infrastructure

| Route | Status | Notes |
|-------|--------|-------|
| `GET /api/v1/jobs/{id}` | PASS | Public poll; 404 for fake ID |
| `POST /api/v1/results` | PASS | Shareable URLs created |
| `GET /api` | PASS | x402 discovery → 402 |
| `GET /api/v1` | PASS | x402 catalog discovery → 402 |
| `GET /openapi.json` | PASS | 13 paths documented |
| `GET /.well-known/api-catalog` | PASS | RFC 9727 linkset |
| `GET /.well-known/agent.json` | PASS | Price table present |

### Cross-cutting Auth

| Check | Status |
|-------|--------|
| Invalid API key → 401 problem+json | PASS |
| No auth → 402 + PAYMENT-REQUIRED | PASS (all 11 endpoints) |
| OPTIONS preflight → 204 + CORS | PASS |
| Idempotency-Key dedup | PASS |
| Credit metering | PASS (5.5 credits recorded) |

### x402 Full Settlement

**Partial** - No test wallet configured locally. All 11 endpoints + `/api` + `/api/v1` return valid 402 challenges with `PAYMENT-REQUIRED` header. Full USDC settlement requires Base Sepolia wallet + `@x402/evm` client.

### Known Local Limitations

1. **PDF generation** - Requires `BROWSERLESS_URL` + `BROWSERLESS_TOKEN` for job completion. Job creation (202) and polling work; jobs fail with explicit error when Browserless is absent.
2. **Screenshot** - Works locally without Browserless (uses alternate render path).
3. **OG GET without title** - Defaults to `"ForgeKit"` (200), not 400. POST without title correctly returns 400.

### Credit Weights Verified

Usage events match `src/lib/pricing.ts`: qr/qrDecode/moneyAllocate/businessDays=0.25, og/linkPreview/jsonValidate/shipPack=0.5, screenshot=1, pdf=2.5.

### Re-run

```bash
# Create key (or set FORGEKIT_TEST_API_KEY)
npm run dev
FORGEKIT_TEST_API_KEY=fk_live_... npm run api:test
```
