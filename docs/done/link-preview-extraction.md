# Link preview extraction upgrade

**Shipped:** 2026-09-01  
**Related:** [Agent API opportunities](./agent-api-opportunities.md) (original `/api/v1/link-preview` route)

## What shipped

Extracted link-preview parsing into a dedicated module with richer metadata coverage (Metascraper-level fields for agent and OG use cases).

### New extractor

[`src/lib/link-preview/extract.ts`](../../src/lib/link-preview/extract.ts) returns:

| Field | Source |
|-------|--------|
| `title`, `description`, `image` | Open Graph + `<title>` |
| `favicon`, `logo` | `<link rel="icon">`, JSON-LD publisher |
| `siteName`, `locale` | `og:site_name`, `og:locale` |
| `twitterCard` | `twitter:card` |
| `canonicalUrl` | `<link rel="canonical">` |
| `author`, `publishedTime` | JSON-LD `author`, `datePublished` |

### Route refactor

[`src/app/api/v1/link-preview/route.ts`](../../src/app/api/v1/link-preview/route.ts) delegates to the extractor; dual-rail billing unchanged (0.5 credits / $0.002 x402).

## Verify

```bash
npm run typecheck
# Local (with API key or x402):
curl -sS "http://localhost:3000/api/v1/link-preview?url=https://news.ycombinator.com" \
  -H "Authorization: Bearer $FORGEKIT_API_KEY" | jq '.canonicalUrl, .twitterCard, .author'
```

## Non-goals

- Full headless render / screenshot fallback for JS-only sites (use screenshot API)
- Paid third-party scrape APIs
