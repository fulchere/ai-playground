# Show HN launch draft

**Post when:** Phase 1 exit audit signed off ([phase1-exit-audit.md](./phase1-exit-audit.md))  
**Timing:** Tuesday–Thursday, 8–10 AM Pacific  
**URL:** https://useforgekit.dev/docs (not homepage)

---

## Title

Show HN: MCP server for screenshots, PDFs, and OG images (pay-per-call or API key)

---

## Body

Hi HN - I built ForgeKit because agents kept spinning up Puppeteer for one-off screenshots, PDFs, and OG images.

**What it is:** A remote MCP server (`dev.useforgekit/forgekit`) with 11 tools - screenshot, PDF, OG image, QR, link preview, JSON validate, ShipPack/ShipVerify, and a few compute helpers.

**How to try it:**
- **Cursor:** Add to Cursor from the docs install snippet, or Smithery `@fulcherethan/forgekit`
- **Humans:** GitHub signup → API key (auto-provisioned) → 250 free credits/month
- **Agents:** x402 USDC on Base for pay-per-call without an account

**Links:**
- Docs + MCP install: https://useforgekit.dev/docs
- Official MCP Registry: `dev.useforgekit/forgekit`
- OpenAPI: https://useforgekit.dev/openapi.json

**Honest traction:** Domain is ~1 week old. No fake testimonials. Usage counter hidden until we have real multi-developer traffic.

Happy to answer questions about MCP auth (API key vs x402), the dual-rail pricing model, or why we put discovery manifests on everything (`server-card.json`, `auth.md`, RFC 9727 api-catalog).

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
- [ ] Smithery listing loads with 11 tools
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
