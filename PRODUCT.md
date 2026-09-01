# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: coding agents in Cursor, Claude Code, and similar harnesses. The job is to capture a screenshot, render a PDF, mint an OG image, or generate a QR code without spinning up Puppeteer/Playwright or operating a browser farm. The situation is an agent session that needs a real artifact, now, via MCP or pay-per-call.

Secondary: human developers who sign in with GitHub, take an API key, and call the same REST surface from an app, script, or dashboard. They evaluate in the web tool playgrounds, then meter usage on a credit pool.

## Product Purpose

ForgeKit is a developer utility API platform. One service produces screenshots, PDFs, OG images, QR codes, link previews, JSON validation, and a small set of agent-readiness/compute helpers, so teams and agents do not run their own headless Chrome or stitch a vendor per output type.

Success is a first successful MCP tool call or REST call with low friction, then paid usage on the shared credit pool.

## Positioning

The durable claim is a **developer utility API**: one auth surface, one credit pool, REST when you need it. It is not a consumer screenshot or QR website.

MCP, x402 USDC on Base, and agent discovery (`/mcp`, OpenAPI, `llms.txt`, RFC 9727 catalog, `auth.md`) are real capabilities. **Agent-first marketing is not locked.** Homepage and launch copy may lead with agents; they may not. Neighboring screenshot/PDF/OG vendors (Urlbox, ScreenshotOne, ApiFlash, Bannerbear, Microlink) typically sell one output type without that combined agent surface.

## Operating Context

- Production site: https://useforgekit.dev
- Agents: remote MCP at `/mcp` (streamable HTTP), registry name `dev.useforgekit/forgekit`, Smithery `@fulcherethan/forgekit`, Cursor deeplink, x402 pay-per-call without an account (USDC on Base; currently on QR and OG)
- Humans: email magic link (primary) or GitHub OAuth → dashboard → auto-provisioned `fk_live_…` key → 1,000 free credits to start, no card → prepaid credit packs ($5 / $10 / $25) with optional auto-refill. Signup trust gate may withhold free credits for throwaway accounts; x402 pay-per-call still works without an account.
- Evaluation: `/docs` inline playgrounds (some anonymous) and `/tools/*` ToolShell pages
- Production capture: Browserless for screenshot/PDF
- Discovery files for agents on public pages (`Accept: text/markdown`, well-known manifests)
- Large programmatic SEO surface (comparisons, integrations, screenshot targets, workflows) used for indexation, not as customer proof

## Capabilities and Constraints

Confirmed REST: `POST /api/v1/screenshot`, `POST /api/v1/pdf`, `GET/POST /api/v1/og`, `GET/POST /api/v1/qr`, `GET/POST /api/v1/link-preview`, `POST /api/v1/json/validate`. Credit weights: screenshot 1.0, PDF 2.5, OG 0.5, QR 0.25, link-preview 0.5, JSON validate 0.5.

Confirmed MCP tools (11): `generate_qr`, `decode_qr`, `generate_og_image`, `extract_link_preview`, `validate_json`, `capture_screenshot`, `render_pdf`, `ship_pack`, `ship_verify`, `allocate_money`, `business_days`.

Billing: unified credit pool; free tier (1,000 credits at signup, watermark); paid via prepaid packs ($5→2,500, $10→6,000, $25→20,000 credits); auto-refill at $10 when balance &lt; 500; x402 USDC per call.

Watermarks on free-tier outputs only. MCP access for all account types.

Open: whether public marketing should lead with MCP/agents or with the REST catalog. Treat as undecided; do not lock either as the only story.

Do not invent customers, logos, usage counts, SLAs beyond the Scale line above, or extra endpoints.

## Brand Commitments

- Name: ForgeKit. Legal/company: ForgeKit.
- Domain: useforgekit.dev
- Support: ops@useforgekit.dev, hello@useforgekit.dev. Agent ops: forgekitagentic@agentmail.to
- Public chrome uses the **wordmark**, not a letter-in-a-square badge in the header.
- Voice: quiet developer-tool. Personality: dense, calm, tool-first. Forbidden in UI copy: Supercharge, Unlock, Seamless, Trusted by.
- Do not reposition as a generic online QR/screenshot gadget.

## Evidence on Hand

Real and citable: the live product, OpenAPI at `/openapi.json`, MCP at `/mcp`, docs and tool playgrounds, integration templates under `templates/`, favicon at `src/app/icon.svg`, privacy/terms.

Not proof — do not cite or invent replacements: `data/testimonials.json` (Launchpad / ReceiptFlow / TicketHive quotes). Show HN draft is explicit: no fake testimonials; hide usage counters until there is real multi-developer traffic. No case studies, press, or traction numbers on hand.

pSEO comparison/benchmark pages exist as marketing surfaces; do not treat seed numbers as independent third-party proof.

## Product Principles

1. Ship the artifact (screenshot, PDF, OG, QR) without making the caller run a browser.
2. One credit pool and one API surface; humans and agents hit the same product.
3. Proof must be real. No fabricated quotes, customers, or usage.
4. Stay a developer utility API, not a consumer tool site. Agent-first homepage copy is optional, not identity.
5. Voice stays dense, calm, and tool-first.
