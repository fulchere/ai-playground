# API Catalog (RFC 9727)

**Shipped:** 2026-08-26  
**Spec:** [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727)

## Behavior

| Request | Response |
|---------|----------|
| `GET /.well-known/api-catalog` | `200` + `application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"` |
| `HEAD /.well-known/api-catalog` | Same headers, including `Link: </.well-known/api-catalog>; rel="api-catalog"` |
| `GET /api/health` | `{ "ok": true }` (catalog `status` target) |

One linkset entry for the ForgeKit REST API (`anchor` = `/api/v1`) with:

- `service-desc` → `/openapi.json`
- `service-doc` → `/docs`
- `status` → `/api/health`

## Implementation

| Piece | Path |
|-------|------|
| Catalog route | `src/app/.well-known/api-catalog/route.ts` |
| Health endpoint | `src/app/api/health/route.ts` |
| llms.txt cross-link | `src/app/llms.txt/route.ts` |

## Verification

```bash
curl -sI http://localhost:3000/.well-known/api-catalog
# Content-Type: application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"

curl -s http://localhost:3000/.well-known/api-catalog
# {"linkset":[...]}

curl -s -X POST https://isitagentready.com/api/scan \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://useforgekit.dev"}'
# checks.discovery.apiCatalog.status === "pass"
```
