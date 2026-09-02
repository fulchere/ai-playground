# Agent Ship Verification — Success Metrics & Decision Framework

**Clock starts:** when CDP Bazaar indexing (all routes) **and** MCP Registry publish are live — not at project kickoff.

**Related:** [monetization-agent-ship-verification.md](../todo/monetization-agent-ship-verification.md) · [x402-discovery-checklist.md](./x402-discovery-checklist.md)

---

## Day 30 — Execution gate (ops only)

| Check | Pass criteria |
|-------|----------------|
| CDP Bazaar `bazaarExtension.found` | All 11+ paid routes indexed (`npm run discovery:verify-bazaar`) |
| MCP Registry | `GET registry.modelcontextprotocol.io/v0.1/servers?search=forgekit` returns ForgeKit |
| Analytics | AI-crawler server logging + MCP `client_origin` in `usage_events` / `x402_events` |
| Attribution | Post-signup survey live on `/dashboard` |

**Outcome:** Pure ops check. Failure = fix infrastructure before reading market signals.

---

## Day 60 — Leading indicators

| Metric | Source | Green signal |
|--------|--------|--------------|
| Otterly mention rate | Otterly prompts 21–24 | Trending up vs baseline |
| MCP tool calls | `usage_events` where `client_origin = 'mcp'` | Any sustained non-zero week |
| x402 settlements | `x402_events` where `event_type = 'settled'` | Any organic ship-pack/ship-verify settlement |
| AI crawler visits | `site_visits` where `device_type = 'ai-crawler'` | Hits on `/docs`, ship pages |

---

## Day 90 — Diagnostic scorecard (not a hard kill)

Score **5 metrics** (1 point each):

1. Bazaar indexing complete
2. Otterly mention rate ≥25% on niche prompts
3. x402 settlements >0 organic/week (ship tools)
4. MCP call trend up (4-week slope)
5. Agent-attributed signups (`signup_attribution` + `utm_source`)

| Score | Decision |
|-------|----------|
| 4–5/5 | **Scale** — invest in citation verification, directory fan-out |
| 2–3/5 | **Hold & diagnose** — fix weakest channel; re-review Day 180 |
| 0–1/5 | **Reposition** — do not sunset infra; revisit wedge (generation + x402, not free scans) |

**Realistic Y1 x402 revenue:** $10–300/mo base, $300–2K/mo upside. Treat x402 as distribution, not primary revenue.

---

## Tracking queries (Supabase)

```sql
-- MCP-origin usage (last 28 days)
select operation, count(*) from usage_events
where client_origin = 'mcp' and created_at > now() - interval '28 days'
group by 1 order by 2 desc;

-- x402 ship settlements (last 28 days)
select operation, count(*) from x402_events
where event_type = 'settled'
  and operation in ('shipPack', 'shipVerify', 'shipBundle', 'shipBundlePremium')
  and created_at > now() - interval '28 days'
group by 1;

-- Attribution responses
select signup_attribution, count(*) from profiles
where signup_attribution is not null
group by 1 order by 2 desc;
```

---

## Day 180 follow-up

If Day 90 was 2–3/5 with working infra, re-run scorecard before any sunset decision. Category-creation timelines in novel agent-commerce spaces often run **6–18 months**.
