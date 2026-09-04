# Discoverability Phase 1 — ops remainder

**Shipped (engineering + P0 listings):** [discoverability-phase1.md](../done/discoverability-phase1.md)  
**Exit audit:** [phase1-exit-audit.md](../ops/phase1-exit-audit.md) — P0 listings **3/3 live**; isitagentready **Level 5**

Phase 1 engineering and directory cascade are **done**. Only ops blockers below remain before Show HN.

## Remaining blockers

| Item | Runbook | Status |
|------|---------|--------|
| CDP Bazaar settlements (QR + OG) | [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md) | [x] QR indexed 2026-09-04; verify-bazaar green |
| Vercel Web Analytics enabled | Project settings | [ ] |
| `VERCEL_AUTOMATION_BYPASS_SECRET` on prod (markdown L4 gate) | [markdown-for-agents.md](../done/markdown-for-agents.md) | [ ] |

## Deferred / optional

- mcp.so ($39 paid) — deferred per done record
- PulseMCP — auto-ingest; verify listing by Day 7
- awesome-mcp-servers PR — after Glama badge stable
- Anthropic Connectors Directory — OAuth 2.1 DCR; Phase 3

## Verification

```bash
./scripts/discovery/verify-phase1-gates.sh
./scripts/discovery/verify-cdp-bazaar.sh
```

When CDP Bazaar passes → [show-hn-draft.md](../ops/show-hn-draft.md).
