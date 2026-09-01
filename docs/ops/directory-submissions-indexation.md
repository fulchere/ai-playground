# Directory submissions for indexation authority

Parallel ops track to improve crawl demand. Does not replace on-site fixes.

**Inbox:** `forgekitagentic@agentmail.to`  
**Related:** [entity-profiles-checklist.md](./entity-profiles-checklist.md), [discoverability-backlog.md](../todo/discoverability-backlog.md)

---

## Priority for indexation (do first)

| # | Platform | Submit URL | Indexation value | Status |
|---|----------|-----------|------------------|--------|
| 1 | **Postman API Network** | [postman.com/explore](https://www.postman.com/explore) | Dev backlink + API discovery | [ ] |
| 2 | **APIs.guru** | OpenAPI PR to [APIs-guru/openapi-directory](https://github.com/APIs-guru/openapi-directory) | Catalog backlink | [ ] |
| 3 | **StackShare** | [stackshare.io/tools/new](https://stackshare.io/tools/new) | Dev tool authority | [ ] |
| 4 | **Crunchbase** | [crunchbase.com](https://www.crunchbase.com) | Entity graph / sameAs | [ ] |
| 5 | **SaaSHub** | Submitted 2026-08-29 | Comparison queries | [x] pending |
| 6 | **G2** | Approved 2026-08-29 | Review + comparison SERPs | [x] live |
| 7 | **AlternativeTo** | Submitted 2026-08-29 | Alternative queries | [x] pending |

## Postman submission checklist

- [ ] Import `https://useforgekit.dev/openapi.json`
- [ ] Collection name: ForgeKit API
- [ ] Description: developer utility APIs (screenshot, PDF, OG, QR)
- [ ] Link to `/docs`, `/llms.txt`, `/mcp`
- [ ] Publish to API Network (public)

## APIs.guru PR checklist

- [ ] Fork openapi-directory
- [ ] Add `APIs/useforgekit.dev/openapi.yaml` from `/openapi.json`
- [ ] Provider: ForgeKit, category: Developer Tools
- [ ] PR title: `Add ForgeKit API`

## StackShare checklist

- [ ] Category: API Tools
- [ ] URL: `https://useforgekit.dev`
- [ ] Verify via `@useforgekit.dev` email

## After listings go live

- [ ] Add `sameAs` URLs to Organization schema (`src/lib/seo/schema.ts`)
- [ ] Link from `/privacy` or `/docs` footer to G2/StackShare profiles
- [ ] Re-check GSC discovered count 4 weeks post-submission

## Not indexation levers (defer)

- MCP Registry / Smithery / Glama — agent discovery, not Google crawl
- Otterly GEO — AI citation, not index rate
- Show HN — traffic spike, not crawl queue fix
