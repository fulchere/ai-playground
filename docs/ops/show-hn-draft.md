# Show HN launch draft

**Post when:** Phase 1 exit audit signed off ([phase1-exit-audit.md](./phase1-exit-audit.md))  
**Timing:** Tuesday–Thursday, 8–10 AM Pacific  
**URL:** https://useforgekit.dev/docs (not homepage)

---

## Title

Show HN: API for screenshots and PDFs without Puppeteer

---

## Body

Hi HN - I built ForgeKit because agents (and I) kept spinning up Puppeteer for one-off screenshots and PDFs.

**What it is:** A managed screenshot, PDF, OG image, link preview, and QR API with one credit pool. REST + OpenAPI. No browser farm to run yourself.

**How to try it:**
- **Docs + playgrounds:** https://useforgekit.dev/docs
- **Humans:** GitHub signup → API key (auto-provisioned) → 1,000 free credits at signup, no card
- **Cursor / Claude Code:** Remote MCP server (`dev.useforgekit/forgekit`) with 6 core tools - screenshot, PDF, OG, QR, link preview, JSON validate. Smithery `@fulcherethan/forgekit`
- **Agents without an account:** x402 USDC on Base for pay-per-call on supported routes

**Links:**
- Docs: https://useforgekit.dev/docs
- OpenAPI: https://useforgekit.dev/openapi.json
- MCP Registry: `dev.useforgekit/forgekit`

**Honest traction:** Domain is ~1 week old. No fake testimonials. Usage counter hidden until we have real multi-developer traffic.

Happy to answer questions about async screenshot jobs, pricing (Stripe credits vs x402), or MCP auth.

---

## Pre-flight (day before)

```bash
./scripts/discovery/verify-phase1-gates.sh
./scripts/discovery/verify-cdp-bazaar.sh   # after CDP settlements
curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://useforgekit.dev"}' | jq '.level'
```

Manual:
- [x] Glama connector Healthy + 11 tools (verified 2026-09-01)
- [ ] Smithery listing loads with 6 core tools in marketing copy
- [ ] cursor.directory plugin scan `safe`
- [ ] "Add to Cursor" deeplink works from hero
- [ ] `/docs` playgrounds work with playground header

---

## Launch day

- Monitor MCP 401/402 rates and signup completions
- Respond to HN comments within 2 hours
- Watch Glama/Smithery referral traffic

## Product Hunt

Schedule 3–4 days after Show HN only if engagement is not a bomb.
