# Growth & Conversion

**Playbook:** [Growth Loops](../playbooks/growth-loops-playbook.md) - §9 Implementation Priority Matrix  
**Shipped:** [done record](../done/growth-and-conversion.md)

## P0 - Foundation (weeks 1–4) ✅

- [x] “Powered by ForgeKit” badge on free-tier outputs (OG, PDF, screenshot, QR)
- [x] Usage tracking + 75 / 90 / 100% threshold alerts (email or in-app)
- [x] Welcome + activation email sequence (4 emails)
- [x] Interactive API playground improvements in `/docs` (beyond static reference)

## P1 - Growth loops (weeks 5–8) ✅

- [x] Referral program (credits for referrals)
- [x] Referral anti-fraud (GitHub trust gate, IP velocity, fraud admin dashboard) - [done](../done/signup-trust-abuse-prevention.md)
- [x] Embeddable widgets with attribution
- [x] Shareable playground result URLs
- [x] Customer testimonial collection + homepage/docs placement
- [x] Live usage counter on homepage

## P2 - Content engine (partially superseded by pSEO)

pSEO comparison/alternative/integration pages are **shipped** - see [done record](../done/pseo-platform-and-seed.md).

- [x] API metadata in generated files (EXIF, PDF producer string)
- [x] Win-back email sequence for churned users
- [ ] Template gallery programmatic pages (if distinct from current integrations corpus)

## P3 - Scale

- [x] Expansion revenue emails (usage velocity) - [done](../done/expansion-revenue-emails.md)
- [ ] G2 / Capterra listing + review collection - [ops checklist](../ops/g2-listing-checklist.md); review link on `/docs`; tracked in [discoverability](./discoverability.md) Phase 0D + Phase 7
- [ ] Build-in-public content calendar - overlaps [discoverability](./discoverability.md) Phase 4 launch sequence
- [ ] GSC feedback loop tied to content pruning (overlaps [pseo-operations](./pseo-operations.md))

## Discoverability (cross-track)

Full dual-track plan: [discoverability.md](./discoverability.md) (Phase 0 active) + [discoverability-backlog.md](./discoverability-backlog.md) (Phases 1–7). Agent ops inbox: `forgekitagentic@agentmail.to` (send/receive verified).

## Already in repo (not growth-loop backlog)

- MCP server at `/mcp`
- `llms.txt`, OpenAPI 3.1, `/docs` reference
- Stripe billing + usage events schema

## Metrics to instrument

See playbook § Key Metrics Dashboard. Core events instrumented; activation rate and API key lifecycle metrics ship on `/dashboard/growth` — see [done record](../done/growth-api-key-metrics.md).
