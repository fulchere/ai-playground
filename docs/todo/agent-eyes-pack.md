# Agent Eyes Pack — product plan (Priority #2 / 10)

**Priority:** **#2 / 10** (new revenue portfolio, Sep 2026) — Top 3 build-first  
**Status:** Research + build plan (2026-09-04)  
**Positioning:** Eyes, not hands — MCP + REST + x402 capture/observe/assert optimized for AI computer-use agents  
**Related:** [monetization-agent-ship-verification.md](./monetization-agent-ship-verification.md) · [monetization-benchmark-data.md](./monetization-benchmark-data.md) · existing `forgekit_capture_screenshot` in `src/lib/mcp/tools.ts` · **downstream:** [monetization-attested-agent-receipt.md](./monetization-attested-agent-receipt.md) (2027 AAR composition)

> **Thesis:** Computer-use agents already have “hands” (Browserbase, Browserless, Playwright MCP, Stagehand Director). The underserved layer is **vision-ready capture**: correct formats/sizes for Claude/OpenAI/Gemini loops, optional SoM overlays, crop/zoom, structured observe payloads, and intent-aware visual assert — sold as credits + x402, not browser-hours.

---

## 1. How computer-use agents consume screenshots

### 1.1 Shared loop (all vendors)

1. Capture pixels at a **known viewport**.
2. Send image to the model (vision / computer tool).
3. Model returns **coordinates or structured actions**.
4. Execute; capture again; repeat.

Sources: [Browserless — Browser Infrastructure for Computer Use Agents](https://www.browserless.io/blog/browser-infrastructure-for-computer-use-agents), [OpenAI Computer use](https://developers.openai.com/api/docs/guides/tools-computer-use), [Anthropic Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool).

The model never owns the browser. **Your harness owns capture quality.** Wrong size → wrong clicks.

### 1.2 Anthropic Claude (computer + browser toolsets)

| Concern | Spec / guidance | URL |
|--------|------------------|-----|
| Tool surface | `computer_toolset_20260801` — 17 members incl. `screenshot`, `zoom`, clicks, type | [Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) |
| `screenshot` | No args; return **image** in `tool_result` | same |
| `zoom` | `region: [x0,y0,x1,y1]` — crop at full res, then scale into usual screenshot dims; **coords stay in full-screenshot space** | same |
| Coordinate frame | Screenshot pixels, origin top-left; must match returned image dims | same + [Vision coordinates](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates) |
| Computer-use exception | Screenshots/zoom images that exceed limits are **rejected** (not auto-downscaled) — resize in the harness | [Vision](https://platform.claude.com/docs/en/build-with-claude/vision) |
| Standard tier limits | Long edge **1568px**; visual token budget **1568** (`⌈w/28⌉ × ⌈h/28⌉`) | [Vision](https://platform.claude.com/docs/en/build-with-claude/vision) |
| High-res tier (4.7+) | Long edge **2576px**; budget **4784** tokens | same |
| Worked example | 1920×1080 → **1456×819** on standard (not 1568×882) | [Vision coordinates](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates) |
| Practical viewports | ~**1280×720** (4.6 family); ~1080p for Opus 4.7; preserve aspect ratio | [Best practices](https://claude.com/blog/best-practices-for-computer-and-browser-use-with-claude) |
| Format | Base64 **PNG** in image blocks (`media_type: image/png`) | Computer use docs |
| Prompting | Put instruction text **before** the image; end batches with screenshot; use zoom for dense UI | Best practices |

**ForgeKit Eyes implication:** Ship presets `claude_standard` (≤1568 token budget), `claude_hires` (≤4784), plus `zoom_region` that returns crop + `full_frame` metadata so agents can map clicks correctly.

### 1.3 OpenAI CUA / computer tool

| Concern | Spec | URL |
|--------|------|-----|
| Loop | `computer_call` → execute → `computer_call_output` with screenshot | [Computer use](https://developers.openai.com/api/docs/guides/tools-computer-use) |
| Payload | `type: computer_screenshot`, `image_url: data:image/png;base64,…` | same |
| Detail | Prefer `detail: "original"` for click accuracy (up to ~10.24 MP / 6000px max on current models; older high≈2048px) | same + community writeups |
| Actions | click, double_click, drag, move, scroll, keypress, type, wait, screenshot | same |
| Scaling rule | If you downscale, map coordinates back before executing | same |
| Alternate path | Code-execution tool (`exec_py` + screenshots) recommended for newer models | same |

**ForgeKit Eyes implication:** Sync REST that returns `{ png_base64, width, height, detail_hint: "original" }` for direct CUA injection — not only async job IDs (today’s MCP screenshot is async-poll, which is a friction point for agent loops).

### 1.4 Browser Use / Browserless / Gemini

- **Browser Use:** `ScreenshotAction` with optional `file_name`; vision modes `True | False | 'auto'`; `screenshot_target_size` with auto coordinate rescale — [browser-use tools/views.py](https://github.com/browser-use/browser-use/blob/main/browser_use/tools/views.py), [Agent API](https://browser-use-browser-use.mintlify.app/api/agent).
- **Browserless:** Documented 1024×768 example viewports for Claude/OpenAI loops; CDP `Page.captureScreenshot`; stealth + sessions for production — [blog](https://www.browserless.io/blog/browser-infrastructure-for-computer-use-agents).
- **Gemini Computer Use:** Screenshot in → `function_call` actions out; client scales normalized coords — [Gemini Computer Use](https://ai.google.dev/gemini-api/docs/computer-use).

### 1.5 Set-of-Mark (SoM)

Microsoft SoM overlays numbered marks so VLMs ground clicks by mark ID instead of raw pixels — [microsoft/SoM](https://github.com/microsoft/SoM/). Agent-oriented implementations:

| Project | Approach | URL |
|---------|----------|-----|
| Vulpine Mark | DOM/CDP bboxes → numbered badges; JSON element map; no GPU | [VulpineOS/vulpine-mark](https://github.com/VulpineOS/vulpine-mark) |
| SoMatic | YOLO + MCP/CLI; click by mark id | [Smyan1909/SoMatic](https://github.com/Smyan1909/SoMatic) |
| SomFlow | Vision + Florence-2 on Apple Silicon | [somflow on PyPI](https://pypi.org/project/somflow/) |

**Eyes Pack SoM mode:** Optional `annotate: "som"` on capture → PNG + `{marks:[{id,bbox,role,text,center}]}`. Differentiator vs commodity URL→PNG APIs.

### 1.6 Observe vs screenshot (Stagehand / Playwright MCP)

| Mode | What model gets | Cost / precision | When |
|------|-----------------|------------------|------|
| A11y / hybrid snapshot | Text tree + refs / xpaths | ~200–400 tokens (Playwright MCP table); deterministic refs | Forms, nav, most web apps |
| Screenshot / vision | Pixels | ~1.3k–5k+ vision tokens; coordinate guess | Canvas, charts, CSS bugs, visual QA |
| Stagehand `observe()` | Structured `Action[]` from a11y (optional vision) | Cached on Browserbase | Plan-then-act | 

Sources: [Playwright MCP Snapshots](https://playwright.dev/mcp/snapshots), [Stagehand observe](https://docs.stagehand.dev/v3/basics/observe).

**Eyes Pack `observe`:** Not a browser controller — return **compact visual+layout summary** (optional OCR/layout JSON + thumbnail) so agents that already have hands can add cheap “eyes” without another CDP session.

---

## 2. Competitive landscape (pricing & positioning)

| Product | Positioning | Price signal | Channel | Gap vs Eyes |
|---------|-------------|--------------|---------|-------------|
| **screenshot-x402** | Pay-per-request agent screenshots; MCP Streamable HTTP; no API keys | ~$0.03 analyze; capture priced per discovery cards; USDC x402 | [screenshotx402.com](https://screenshotx402.com/) | Pure capture; no SoM/zoom/assert; ForgeKit already cheaper on base screenshot ($0.002) |
| **Agent402 Screenshot** | Wallet-only x402 tool | **$0.015**/call PNG | [agent402.tools/tools/screenshot](https://agent402.tools/tools/screenshot) | Single GET; no computer-use presets |
| **x402tools `image.screenshot`** | Marketplace MCP tool | **$0.05** USDC Base | [Glama tool page](https://glama.ai/mcp/servers/acrylicfiddle/x402tools-mcp/tools/image.screenshot) | Expensive; generic |
| **klymax / screenshot-pdf-x402** | Capture + PDF micropayments | **$0.015** screenshot / $0.02 PDF | [Br0ski777/screenshot-pdf-x402](https://github.com/Br0ski777/screenshot-pdf-x402) | Commodity |
| **SnapRender** | “Give your agent eyes”; hosted MCP; Claude connector pitch | Free 200/mo; Growth **$29**/10k (~$0.003); Pro $79/50k; Scale $199/200k; cache free | [snap-render.com/ai-agents](https://snap-render.com/ai-agents) | Closest messaging rival; no SoM/assert/x402 dual-rail |
| **AgentScreenshots** | Local CLI `agentshot` for coding agents | Free 100 checks; Solo €5/2k; Pro €20/10k; Studio €100/100k | [agentscreenshots.com/pricing](https://agentscreenshots.com/pricing) | Local-first, not hosted API/MCP |
| **ScreenshotEngine** | Hosted MCP `take_screenshot` | Free 100/mo | [screenshotengine.com/mcp](https://www.screenshotengine.com/mcp) | Commodity capture |
| **Rendex** | MCP screenshot + extract | Free 100; Starter $69/10k; Pro $179/100k | [rendex.dev](https://rendex.dev/use-cases/ai-agent-screenshots) | Broader render; not CU-optimized |
| **SnapDiff** | Visual regression + **intent-aware** MCP verify | Free 200 diffs / 2k shots; **$19**/1k diffs; Pro ~$59; Team $119; Scale $299; overage $0.01/diff, $0.002/shot | [snapdiff.ai](https://snapdiff.ai/) · [MCP](https://github.com/corralimited/snapdiff-mcp) | Owns `assert_visual` niche; ForgeKit should partner or lightly implement |
| **Browserbase + Director** | Hands: hosted browsers, Stagehand, NL→agent | Free 1 hr / 3 agent runs; Dev **$20**/100 hrs; Startup **$99**/500 hrs; ~$0.10–0.12/browser-hr | [browserbase.com/pricing](https://www.browserbase.com/pricing) · [Director](https://www.browserbase.com/director) | Complementary, not substitute — they sell sessions |
| **Browserless** | CDP browser farm for CU loops | Infra pricing | [browserless.io blog](https://www.browserless.io/blog/browser-infrastructure-for-computer-use-agents) | Hands |
| **ForgeKit (today)** | Screenshot/PDF/OG/QR + MCP + x402 | Screenshot **$0.002** x402 (1 credit × $0.002 PAYG) | `useforgekit.dev/mcp` | Async-only MCP capture; no CU presets / SoM / assert |

### Positioning map

```
                    HANDS (sessions, click, stealth)
                    ↑
         Browserbase · Browserless · Playwright MCP
                    │
                    │   complementary
                    │
   ← TEXT OBSERVE ──┼── VISUAL EYES →
   Stagehand a11y   │   SnapRender, screenshot-x402,
   Playwright snap  │   Agent402, ForgeKit Eyes ★
                    │
                    ↓
              ASSERT / DIFF
              SnapDiff · Percy/Chromatic (legacy)
```

**Tagline candidates:** “Eyes for agents that already have hands.” / “CU-ready screenshots: resize, zoom, SoM, assert.”

---

## 3. Ideal MCP tool schemas

Design for: Claude connectors, Cursor, OpenAI tool_call, LangChain, x402 agents. Prefer **sync image return** for CU loops; keep async job path for large full-page / batch.

### 3.1 `forgekit_capture_screenshot` (v2 — CU-ready)

```json
{
  "name": "forgekit_capture_screenshot",
  "description": "Capture a vision-ready screenshot for computer-use agents. Returns image bytes (or URL) sized to the selected model preset so click coordinates stay aligned. Prefer this over raw 4K captures. Use observe for layout JSON without full vision tokens; use assert_visual to verify UI changes.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "url": { "type": "string", "format": "uri" },
      "html": { "type": "string", "description": "Inline HTML when URL is unavailable" },
      "preset": {
        "type": "string",
        "enum": ["claude_standard", "claude_hires", "openai_original", "cua_1024x768", "raw"],
        "default": "claude_standard"
      },
      "viewport": {
        "type": "object",
        "properties": {
          "width": { "type": "integer" },
          "height": { "type": "integer" },
          "deviceScaleFactor": { "type": "number", "default": 1 }
        }
      },
      "region": {
        "type": "array",
        "items": { "type": "number" },
        "minItems": 4,
        "maxItems": 4,
        "description": "Crop [x0,y0,x1,y1] in full-page/viewport pixels (Claude zoom semantics)"
      },
      "fullPage": { "type": "boolean", "default": false },
      "format": { "type": "string", "enum": ["png", "jpeg", "webp"], "default": "png" },
      "quality": { "type": "integer", "minimum": 1, "maximum": 100, "default": 85 },
      "annotate": { "type": "string", "enum": ["none", "som"], "default": "none" },
      "blockAds": { "type": "boolean" },
      "blockCookieBanners": { "type": "boolean" },
      "waitFor": { "type": "string", "description": "CSS selector or ms" },
      "return": {
        "type": "string",
        "enum": ["image", "url", "both"],
        "default": "both",
        "description": "image = MCP image content block; url = HTTPS fetch for CUA data URLs"
      },
      "sync": { "type": "boolean", "default": true }
    },
    "oneOf": [{ "required": ["url"] }, { "required": ["html"] }]
  }
}
```

**Ideal output (structured text + image block):**

```json
{
  "width": 1280,
  "height": 720,
  "preset": "claude_standard",
  "format": "png",
  "coordinate_space": "image_pixels",
  "scale_to_native": { "x": 1.5, "y": 1.5 },
  "image_url": "https://…",
  "marks": null,
  "tokens_estimate": { "claude_patches": 1296 }
}
```

### 3.2 `forgekit_observe`

```json
{
  "name": "forgekit_observe",
  "description": "Cheap visual observation of a URL: compact layout summary, optional OCR text, element candidates with bboxes. Prefer when you need to understand the page without spending full screenshot vision tokens every turn. Not a browser controller — use Playwright/Browserbase for clicks.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "url": { "type": "string", "format": "uri" },
      "intent": {
        "type": "string",
        "description": "What the agent is looking for, e.g. 'primary CTA in hero'"
      },
      "include": {
        "type": "array",
        "items": {
          "type": "string",
          "enum": ["thumbnail", "ocr", "som", "dom_summary", "a11y_summary"]
        },
        "default": ["thumbnail", "a11y_summary"]
      },
      "max_elements": { "type": "integer", "default": 40 }
    },
    "required": ["url"]
  }
}
```

**Output shape:** `{ summary, elements:[{id,role,name,bbox,center}], thumbnail_url?, ocr? }` — Stagehand-like Action candidates without owning the session.

### 3.3 `forgekit_assert_visual`

Inspired by SnapDiff’s `snapdiff_verify_ui_change` ([blog](https://snapdiff.ai/blog/catching-ai-agent-ui-drift), [MCP README](https://github.com/corralimited/snapdiff-mcp)):

```json
{
  "name": "forgekit_assert_visual",
  "description": "Compare current URL (or image) to a baseline. Returns verdict + next_action for coding/CU agents. Pass intent and optional intent_regions so expected changes are not flagged as regressions.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "url": { "type": "string", "format": "uri" },
      "baseline_id": { "type": "string" },
      "baseline_url": { "type": "string", "format": "uri" },
      "intent": {
        "type": "string",
        "description": "One sentence: what you meant to change"
      },
      "intent_regions": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "selector": { "type": "string" },
            "bbox": {
              "type": "array",
              "items": { "type": "number" },
              "minItems": 4,
              "maxItems": 4
            }
          }
        }
      },
      "threshold": { "type": "number", "default": 0.01 }
    },
    "required": ["url", "intent"]
  }
}
```

**Verdicts:** `pass | expected_change_detected | unexpected_regression | no_change_detected | needs_human_review`  
**Always return:** `next_action`, `diff_pct`, `review_url`.

### 3.4 MCP annotations & x402

- `readOnlyHint: true`, `openWorldHint: true` on capture/observe.
- Paid tools via existing `_meta["x402/payment"]` path (`src/lib/mcp/x402-tools.ts`).
- Free: `health`, `tools/list`, cache hits (match SnapRender/ScreenshotEngine “pay only for success”).

---

## 4. Token cost: screenshots vs DOM / a11y

### 4.1 Published / documented numbers

| Source | Claim | URL |
|--------|-------|-----|
| Anthropic Vision | Tokens = `⌈w/28⌉ × ⌈h/28⌉`; standard cap 1568; hires 4784 | [Vision](https://platform.claude.com/docs/en/build-with-claude/vision) |
| Anthropic table | 1000×1000 → **1296** tokens; 1920×1080 → **1560** after downscale (standard) | same |
| Computer-use field reports | ~**1000–1800** tokens/screenshot typical; ~1300 for ~1000² | [BrowserBash](https://browserbash.com/blog/computer-use-cost-and-limits), [AI-Knowledge wiki](https://github.com/frederictriquet/AI-Knowledge/blob/master/wiki/tools/computer-use.md) |
| Opus 4.7 | Same UI screenshot can cost **~2.6–3×** tokens vs 4.6 at max res | [Claude Code Camp](https://www.claudecodecamp.com/p/images-cost-3x-more-tokens-in-claude-opus-4-7) |
| Playwright MCP docs | A11y snapshot **~200–400** tokens vs screenshot **~3000–5000** | [playwright.dev/mcp/snapshots](https://playwright.dev/mcp/snapshots) |
| PageBolt blog | Screenshot MCP ~400 tokens/page vs Playwright MCP ~5k (community; methodology soft) | [pagebolt.dev](https://pagebolt.dev/blog/screenshot-mcp-token-cost) |
| nssa checklist | Screenshots fill 200k context in **&lt;100** shots at 1–1.8k each | [nssa.io](https://nssa.io/tech/claude-computer-and-browser-use-a-practical-reliability-checklist/) |

### 4.2 Product implications

1. **Resize before return** — customers save model $; ForgeKit sells “token-aware presets” as the feature.
2. **Observe first, screenshot when needed** — hybrid loop (Stagehand/Playwright pattern).
3. **Zoom/crop** — pay one small image instead of maxing hires budget every turn.
4. **JPEG vs PNG** — does **not** change Anthropic token count (pixels matter); JPEG helps bandwidth/latency only ([DEV Community](https://dev.to/multigrid/claude-vision-image-size-and-token-cost-per-image-5gln)).
5. Publish a ForgeKit calculator page (pSEO + product): “tokens per preset” — compounds [monetization-benchmark-data.md](./monetization-benchmark-data.md).

### 4.3 Rough cost math (illustrative)

At Sonnet ~$3/MTok input: 1500 vision tokens ≈ **$0.0045**/shot model-side.  
ForgeKit capture at **$0.002** is often **cheaper than the vision tokens it enables** — sell that framing.

At Opus hires ~4500 tokens × $15/MTok ≈ **$0.067**/shot model-side → Eyes Pack ROI is obvious if crop/preset cuts that by 2–3×.

---

## 5. Packaging

### 5.1 Recommended three-rail model (matches ForgeKit DNA)

| Rail | Who | Meter | Price anchor |
|------|-----|-------|--------------|
| **A. Credit packs** (Stripe) | Humans / CI / Cursor | Credits (screenshot=1; observe=0.5; assert=2; som=+0.5) | Keep PAYG **$0.002**/credit; sell packs with volume discount |
| **B. x402 per-call** | Autonomous agents | USDC Base | Screenshot **$0.002–0.005**; observe **$0.001–0.003**; assert **$0.01–0.02**; som annotate **+$0.002** |
| **C. Agent Eyes Pack SKU** | Teams running CU fleets | Monthly quota + soft overage | **$29 / $79 / $199** (mirror SnapRender) OR **“agent seats”** as marketing for quota (AgentScreenshots deliberately avoids seats — prefer **quota licenses**) |

### 5.2 Do / don’t

| Do | Don’t |
|----|-------|
| Dual-rail: x402 trial → credit conversion (same as ShipVerify playbook) | Pure seat-based SaaS before usage demand is proven |
| Cache hits free (SnapRender lesson) | Charge for failed SSRF/blocked renders |
| Bundle Eyes with ShipPack / OG | Compete with Browserbase on browser-hours |
| Outcome SKUs later: “CU-ready capture pack” | Undercut to $0 and race SnapRender on raw PNG |

### 5.3 Price ladder vs market

| Call type | Market range | ForgeKit target |
|-----------|--------------|-----------------|
| Raw PNG | $0.002–0.05 | **$0.002** (defend) |
| CU-preset + metadata | Rare | **$0.003–0.005** |
| SoM annotate | Rare | **+$0.002–0.005** |
| Observe compact | Rare | **$0.001–0.003** |
| Assert / intent diff | SnapDiff flat monthly | **$0.01–0.02** x402 or pack quota |

Honest ceiling: x402 Bazaar GMV is still small ([ship-verify doc](./monetization-agent-ship-verification.md)); treat Eyes x402 as **distribution**, credits as **revenue**.

---

## 6. Distribution

| Channel | Action | URL / note |
|---------|--------|------------|
| **Official MCP Registry** | Republish `dev.useforgekit/forgekit` with new tools + icons | [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io) — already live since 2026-08-27 |
| **Claude Connectors** | Hosted remote MCP HTTPS; OAuth or approved auth headers; submit Directory | [Connectors overview](https://claude.com/docs/connectors/overview) · [Remote MCP](https://claude.com/docs/connectors/custom/remote-mcp) · SnapRender already pitches “Anthropic connector standards” |
| **Cursor** | `~/.cursor/mcp.json` + [cursor.directory](https://cursor.directory) listing | Existing ops: `docs/ops/cursor-directory-submit.md` |
| **Smithery / Glama / mcp.so** | Republish after tool bump | Glama connector ops in `docs/ops/glama-connector.md` |
| **x402 Bazaar / CDP** | Declare discovery extensions for new ops | Existing `/.well-known/x402.json` |
| **LLM directories** | Tool description SEO: “computer use screenshot MCP”, “CUA-ready capture” | GEO playbook first-mover windows |
| **OpenAI / LangChain** | REST OpenAPI + example CUA loop using ForgeKit URL | Docs recipes |
| **Not primary** | Browserbase marketplace (they’re hands) | Partner blog: “Eyes + Hands” instead |

**Auth note:** Claude remote connectors hit ForgeKit from **Anthropic IPs** — keep MCP publicly reachable; Cloudflare Bot Fight / BIC must allow MCP (already learned on Glama).

---

## 7. 30 / 60 / 90 day build plan

### Days 0–30 — CU-ready capture (MVP Eyes)

**Build**

- [ ] Sync capture path for MCP: return image content block + JSON metadata (keep async for fullPage/batch).
- [ ] Presets: `claude_standard`, `claude_hires`, `cua_1024x768`, `openai_original` with documented resize algorithm (match Anthropic reference).
- [ ] `region` crop with `coordinate_space` + `scale_to_native` in response.
- [ ] `tokens_estimate.claude_patches` in response.
- [ ] REST: `POST /api/v1/screenshot/agent` (or extend existing) with same schema.
- [ ] Docs page: `/docs/agent-eyes` + OpenAPI + skill `forgekit-agent-eyes`.
- [ ] pSEO stub: “Claude computer use screenshot size” calculator.

**Acceptance criteria**

1. Claude computer-use harness using ForgeKit image at `claude_standard` gets **validation-pass** tool_results (no oversize reject).
2. Click coords from model, scaled by `scale_to_native`, land within **±5px** of target on a fixture page (internal harness).
3. MCP `tools/list` exposes updated descriptions; Registry republished.
4. x402 settlement on new route green in `discovery:settle-bazaar`.
5. P50 sync capture ≤ **3s** for example.com viewport PNG (exclude cold start).

### Days 31–60 — Observe + SoM

**Build**

- [ ] `forgekit_observe` (thumbnail + a11y_summary and/or DOM summary; optional OCR).
- [ ] `annotate: "som"` via CDP/DOM badges (prefer Vulpine-style DOM marks over GPU YOLO for cost).
- [ ] Cache layer: URL+preset+viewport → free/cheap hits (R2), SnapRender-like.
- [ ] Agent Eyes Pack Stripe SKU ($29 Growth) OR credit pack “Eyes 10k”.
- [ ] Claude connector listing package + Cursor directory update.
- [ ] Benchmark: tokens_estimate vs Anthropic bill on 20 fixtures → publish methodology.

**Acceptance criteria**

1. SoM capture returns ≥ N interactive marks on fixture; mark centers within element bboxes.
2. `observe` response ≤ **800** tokens of text for typical marketing page (hard cap in schema/truncation).
3. Cache hit rate ≥ **20%** on public demo traffic after week 2.
4. One public customer or design partner running CU loop against Eyes endpoint.
5. Pricing page compares Eyes vs Browserbase hours (eyes vs hands education).

### Days 61–90 — Assert + distribution moat

**Build**

- [ ] `forgekit_assert_visual` MVP: baseline store, pixel diff, intent_regions, verdicts.
- [ ] Optional: thin proxy to SnapDiff for teams that need full VRT (affiliate) vs own MVP.
- [ ] Bundles: Eyes + ShipVerify certificate “visual + agent-ready”.
- [ ] Directory fan-out complete; Claude Connectors Directory submission.
- [ ] Eval suite in `packages/screenshot-benchmark`: CU preset conformance tests.
- [ ] Day-90 kill/scale gate metrics.

**Acceptance criteria**

1. Assert tool returns SnapDiff-compatible verdict enum on 10 intentional fixtures (5 pass / 5 fail).
2. ≥ **3** discovery surfaces listing Eyes tools (Registry, Glama, Claude or Cursor).
3. Revenue signal: ≥ **$100** combined credits+x402 attributed to Eyes ops **or** ≥ 5 paying upgrades citing Eyes.
4. No P0 SSRF/abuse regressions; observe/assert rate-limited.
5. Written differentiation one-pager vs Browserbase Director published on site.

### Kill / pivot criteria (Day 90)

| Signal | Action |
|--------|--------|
| SnapRender clones + zero willingness to pay for presets | Collapse to docs-only “CU presets” on existing screenshot; don’t build assert |
| Assert demand dominates | Double-down on VRT; partner SnapDiff |
| x402 volume only, no credit conversion | Keep x402 as lead-gen; don’t staff agent seats |
| Browserbase partnership inbound | Co-market Eyes+Hands; don’t build sessions |

---

## 8. Risks & differentiation vs Browserbase (“eyes vs hands”)

### 8.1 Differentiation

| | Browserbase / Director / Browserless | ForgeKit Agent Eyes |
|--|--------------------------------------|---------------------|
| Sells | Browser **time**, stealth, concurrency, Stagehand act/observe | **Pixels + metadata** optimized for model APIs |
| Agent needs | Live session, cookies, proxies | Model-ready image / observe / assert |
| Failure mode | Bot detect, session death | Bad resize → miss-clicks (Eyes owns this) |
| Pricing unit | Browser-hour / agent run | Credit / x402 call / pack |
| Moat | Infra + Stagehand | Dual-rail commerce + CU presets + ForgeKit catalog + ShipVerify bundle |

**One-liner:** Browserbase gives agents hands; ForgeKit gives agents correctly sized eyes — and proof when the UI drifted.

### 8.2 Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Commodity screenshot race to $0 | High | Don’t compete on raw PNG; compete on CU presets, SoM, assert, dual-rail |
| SnapRender owns “agent eyes” phrase | Med | Out-execute on Claude/OpenAI conformance + x402 + ShipVerify bundle |
| SnapDiff owns assert | Med | MVP assert or affiliate; don’t pretend full Percy replacement in 90 days |
| Async MCP friction | High today | Sync image return is Day-30 P0 |
| Token economics push agents to a11y-only | Med | Position Eyes for canvas/CSS/visual QA; observe as hybrid |
| Abuse / SSRF / pornographic capture | High | Existing SSRF + rate limits; expand for observe/assert |
| Claude connector auth / Anthropic IP allowlists | Med | Follow remote MCP OAuth/header docs; BIC exceptions |
| Building “hands” by accident | High | Explicit non-goals: no click, type, stealth, residential proxy SKUs |
| Opus hires 3× token bills reduce screenshot frequency | Med | Crop/zoom/observe become more valuable, not less |

### 8.3 Explicit non-goals (90-day)

- Hosted browser sessions / CDP endpoints
- Full Stagehand-competitive `act()`
- Desktop OS control (X11/VNC)
- Replacing Playwright MCP for form automation

---

## 9. Source index (URLs)

### Computer use & vision

- https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool  
- https://platform.claude.com/docs/en/build-with-claude/vision  
- https://platform.claude.com/docs/en/build-with-claude/vision-coordinates  
- https://claude.com/blog/best-practices-for-computer-and-browser-use-with-claude  
- https://developers.openai.com/api/docs/guides/tools-computer-use  
- https://ai.google.dev/gemini-api/docs/computer-use  
- https://www.browserless.io/blog/browser-infrastructure-for-computer-use-agents  
- https://playwright.dev/mcp/snapshots  
- https://docs.stagehand.dev/v3/basics/observe  
- https://github.com/browser-use/browser-use  

### SoM

- https://github.com/microsoft/SoM/  
- https://github.com/VulpineOS/vulpine-mark  
- https://github.com/Smyan1909/SoMatic  

### Competitors

- https://screenshotx402.com/  
- https://agent402.tools/tools/screenshot  
- https://snap-render.com/ai-agents  
- https://agentscreenshots.com/pricing  
- https://www.screenshotengine.com/mcp  
- https://rendex.dev/use-cases/ai-agent-screenshots  
- https://snapdiff.ai/  
- https://github.com/corralimited/snapdiff-mcp  
- https://www.browserbase.com/pricing  
- https://www.browserbase.com/director  
- https://docs.browserbase.com/platform/browser/files/screenshots  

### Tokens / cost

- https://browserbash.com/blog/computer-use-cost-and-limits  
- https://www.claudecodecamp.com/p/images-cost-3x-more-tokens-in-claude-opus-4-7  
- https://pagebolt.dev/blog/screenshot-mcp-token-cost  
- https://nssa.io/tech/claude-computer-and-browser-use-a-practical-reliability-checklist/  

### Distribution

- https://registry.modelcontextprotocol.io  
- https://claude.com/docs/connectors/overview  
- https://claude.com/docs/connectors/custom/remote-mcp  
- https://modelcontextprotocol.io/registry/about  

---

## 10. Immediate next actions (engineering)

1. Spec OpenAPI for `/api/v1/screenshot/agent` + MCP schema PR.  
2. Implement Anthropic-compatible resize helper (port reference from vision-coordinates docs).  
3. Flip MCP screenshot to sync-by-default for viewport captures.  
4. Add this track to weekly backlog review; Day 0 = first sync CU-preset merge to prod.
