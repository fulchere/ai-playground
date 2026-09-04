# Evidence Packs — gross margin estimate (Days 31–60)

Rough COGS vs revenue for planning. Not audited financials.

## Revenue unit

- **10 credits** per pack ≈ **~$0.02** at typical prepaid credit pricing (varies by pack size).

## COGS drivers (order of magnitude)

| Component | Notes | Est. at 1k packs/mo |
|-----------|--------|---------------------|
| Chromium / Browserless | Dominates; minutes + bandwidth | Primary cost |
| DigiCert RFC 3161 | Public endpoint, ~$0 until rate-limited | ≈ $0 |
| R2 storage | Private prefix; 30–90d typical | Cents |
| TSA failover / retries | Rare | Negligible |

## Target

Plan target **≥70% gross margin** after Chromium + storage. If DigiCert rate-limits force paid TSA, re-estimate before Scale.

## Review cadence

Revisit when partner volume hits ~1k packs/mo or TSA errors spike in logs.
