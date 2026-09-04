# Evidence Packs — WACZ forensic spike decision

**Date:** 2026-09-04  
**Flag:** `EVIDENCE_WACZ=1` (spike only; not OpenAPI / GA)  
**Code:** `src/lib/evidence/wacz.ts`

## Spike goal

Produce a minimal WACZ (or document blockers) from the existing capture path within ~2–3 eng days.

## Findings

1. **Current AEP artifacts** (PNG, PDF, HTML, headers, manifest, TSR, OTS) are sufficient for the tamper-evident ZIP product.
2. **True WACZ** needs WARC records, `datapackage.json`, CDXJ indexes, and preferably Browserless/CDP WARC export — not a thin ZIP rename.
3. Hosted Browserless free-tier concurrency and API surface do not expose a turnkey WARC/WACZ exporter today; building one in-process is multi-day and COGS-heavy.
4. Spike helper returns a documented blocker when the flag is on; no GA API surface.

## Decision

| Item | Outcome |
|------|---------|
| Ship WACZ as GA in Days 61–90 | **No — defer** |
| Revisit | Q4+ if ≥1 OEM partner requires offline webrecorder-compatible archives |
| QTSP / eIDAS qualified timestamps | **Still deferred** (separate from WACZ) |
| Object Lock Compliance mode | **Still deferred** |

## COGS note

WACZ increases storage and CPU vs PNG/PDF packs; keep optional behind paid SKU if revisited.

## Related

- [evidence-margin-estimate.md](./evidence-margin-estimate.md)
- Todo: [monetization-attested-evidence-packs.md](../todo/monetization-attested-evidence-packs.md) Days 61–90
