# Homepage Link Headers (RFC 8288)

**Shipped:** 2026-08-26  
**Skill:** [link-headers](https://isitagentready.com/.well-known/agent-skills/link-headers/SKILL.md)  
**Specs:** [RFC 8288](https://www.rfc-editor.org/rfc/rfc8288), [RFC 9727 §3](https://www.rfc-editor.org/rfc/rfc9727#section-3)

## Behavior

`GET` / `HEAD /` returns a `Link` header advertising machine-readable discovery targets:

```
Link: </.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json", </openapi.json>; rel="service-desc"; type="application/json", </docs>; rel="service-doc"; type="text/html", </llms.txt>; rel="describedby"; type="text/plain"
```

| rel | Target |
|-----|--------|
| `api-catalog` | `/.well-known/api-catalog` |
| `service-desc` | `/openapi.json` |
| `service-doc` | `/docs` |
| `describedby` | `/llms.txt` |

## Implementation

| Piece | Path |
|-------|------|
| Shared header value | `src/lib/discovery/link-headers.ts` |
| Next.js static headers | `next.config.ts` |
| Vercel headers | `vercel.json` |
| Proxy (incl. markdown rewrite) | `src/proxy.ts` |
| Cloudflare Transform Rule | Zone `useforgekit.dev`, phase `http_response_headers_transform`, ref `homepage_agent_link_headers` |

Origin + edge both emit the header (`operation: "add"` on Cloudflare). Duplicate identical `Link` headers are valid per RFC 8288.

## Verification

```bash
curl -sI http://localhost:3000/ | grep -i '^link:'

curl -sI https://useforgekit.dev/ | grep -i '^link:'

curl -s -X POST https://isitagentready.com/api/scan \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://useforgekit.dev"}'
# checks.discoverability.linkHeaders.status === "pass"
```
