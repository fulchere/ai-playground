# Markdown for Agents

**Shipped:** 2026-08-26  
**Skill:** [markdown-negotiation](https://isitagentready.com/.well-known/agent-skills/markdown-negotiation/SKILL.md)  
**Reference:** [Cloudflare Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/)

## Why app-level

`useforgekit.dev` is proxied through Cloudflare, but the zone is on the **Free** plan. Cloudflare’s native `content_converter` (Markdown for Agents) is Pro+ only and reports `editable: false`. Conversion therefore runs at the Next.js origin.

## Behavior

| Request | Response |
|---------|----------|
| `Accept: text/markdown` (preferred over `text/html`) | `Content-Type: text/markdown; charset=utf-8` |
| Browser / default Accept | HTML unchanged |
| `/api/*`, `/mcp`, `/dashboard/*`, `/auth/*`, `/login`, `/signup`, machine docs | Never converted |

Response extras: YAML frontmatter (`title`, `description`, `image`), chrome-stripped `<main>`, trailing JSON-LD fence, `x-markdown-tokens`, `x-original-tokens`, `Vary: Accept`.

## Implementation

| Piece | Path |
|-------|------|
| Accept + path eligibility | `src/lib/markdown/accept.ts` |
| HTML → agent markdown | `src/lib/markdown/html-to-markdown.ts` (cheerio + turndown) |
| Internal converter | `src/app/api/internal/markdown/route.ts` |
| Rewrite + `Vary: Accept` | `src/proxy.ts`, `next.config.ts` headers, `vercel.json` |

Flow: eligible GET → proxy rewrite to `/api/internal/markdown` (internal headers) → same-origin HTML fetch with `Accept: text/html` and `x-forgekit-markdown-skip` → convert → markdown response. On Vercel, inner fetch uses `https://${VERCEL_URL}` to avoid Cloudflare re-entry; locally it uses `http://127.0.0.1` (not `NEXT_PUBLIC_APP_URL`).

## Verification

```bash
curl -sI -H "Accept: text/markdown" https://useforgekit.dev/
# Content-Type: text/markdown; charset=utf-8
# Vary: Accept
# x-markdown-tokens: …

curl -sI -H "Accept: text/html" https://useforgekit.dev/
# Content-Type: text/html

curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://useforgekit.dev"}'
# checks.contentAccessibility.markdownNegotiation.status === "pass"
```
