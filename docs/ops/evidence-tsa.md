# Evidence Packs — DigiCert TSA ops

RFC 3161 timestamps for Attested Evidence Packs use DigiCert’s public TSA.

## Endpoint

| Env | Default / notes |
|-----|-----------------|
| (default) | `http://timestamp.digicert.com` |
| `EVIDENCE_TSA_URL` | Override primary |
| `EVIDENCE_TSA_FAILOVER_URL` | Optional secondary TSA if primary fails |
| `EVIDENCE_TSA_MOCK=1` | **Dev/tests only** — never in production |

No DigiCert API key is required for the public code-signing TSA endpoint.

## SLA

**None.** DigiCert’s public TSA is best-effort / rate-limited. ForgeKit treats TSA failure as **pack failure** (fail-closed): we do not ship unattested “completed” packs.

## Alerts

Watch admin Evidence ops (`/dashboard/admin/evidence`) for TSA failure spikes (error text matching TSA / RFC 3161). If failure rate climbs:

1. Confirm DigiCert endpoint reachability from Vercel region
2. Set `EVIDENCE_TSA_FAILOVER_URL` to a known-good alternate if approved
3. Pause marketing of Evidence packs until P95 success recovers

## Related

- [evidence-keys.md](./evidence-keys.md)
- [evidence-support-macro.md](./evidence-support-macro.md)
- Client: `src/lib/evidence/tsa.ts`
