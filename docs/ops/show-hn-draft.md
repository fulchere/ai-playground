# Show HN launch draft

**Post when:** Phase 1 exit audit signed off ([phase1-exit-audit.md](./phase1-exit-audit.md)) — **ops leftovers closed 2026-09-04**  
**Timing:** Tuesday–Thursday, 8–10 AM Pacific  
**URL:** https://useforgekit.dev/docs (not homepage)

**Status:** Copy-ready for you to publish. Agent cannot post to your HN account.

---

## Title

Show HN: API for screenshots and PDFs without Puppeteer

---

## Body

Hi HN - I built ForgeKit because agents (and I) kept spinning up Puppeteer for one-off screenshots and PDFs.

**What it is:** A managed screenshot, PDF, OG image, link preview, and QR API with one credit pool. REST + OpenAPI. No browser farm to run yourself. Also ships Attested Evidence Packs (tamper-evident URL captures — not affidavits).

**How to try it:**
- **Docs + playgrounds:** https://useforgekit.dev/docs
- **Humans:** GitHub signup → API key (auto-provisioned) → 1,000 free credits at signup, no card
- **Cursor / Claude Code:** Remote MCP server (`dev.useforgekit/forgekit`) — Smithery `@fulcherethan/forgekit`
- **Agents without an account:** x402 USDC on Base for pay-per-call on supported routes

**Links:**
- Docs: https://useforgekit.dev/docs
- OpenAPI: https://useforgekit.dev/openapi.json
- MCP Registry: `dev.useforgekit/forgekit`
- Evidence: https://useforgekit.dev/evidence

**Honest traction:** Domain is young. No fake testimonials. Usage counter hidden until we have real multi-developer traffic.

Happy to answer questions about async screenshot jobs, pricing (Stripe credits vs x402), MCP auth, or Evidence Packs.

---

## Pre-flight (day before / 2026-09-04)

```bash
./scripts/discovery/verify-phase1-gates.sh   # 6/6 pass (2026-09-04)
npm run discovery:verify-bazaar               # 5/5 pass
curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://useforgekit.dev"}' | jq '.level'
# → 5 (Level 5)
```

Manual:

- [x] Glama connector Healthy + tools (verified earlier; re-check day-of)
- [x] MCP server-card live with ≥11 tools (15 as of 2026-09-04)
- [x] Markdown `Accept: text/markdown` → `text/markdown`
- [x] Registry lists `dev.useforgekit/forgekit`
- [x] CDP Bazaar merchant catalog active (11 resources)
- [ ] Smithery listing loads with tools in marketing copy (spot-check day-of)
- [ ] cursor.directory plugin scan `safe` (spot-check day-of)
- [ ] "Add to Cursor" deeplink works from hero (spot-check day-of)
- [x] `/docs` returns 200; playgrounds available
- [x] Web Analytics recording; bypass secret on Production

---

## Launch day

1. Post title + body above to https://news.ycombinator.com/submit (Show HN)
2. Monitor MCP 401/402 rates and signup completions
3. Respond to HN comments within 2 hours
4. Watch Glama/Smithery referral traffic

## Product Hunt

Schedule 3–4 days after Show HN only if engagement is not a bomb.
