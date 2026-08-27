# Auth.md Agent Registration Discovery

**Shipped:** 2026-08-26  
**Skill:** [auth-md](https://isitagentready.com/.well-known/agent-skills/auth-md/SKILL.md)  
**Specs:** [RFC 9728](https://www.rfc-editor.org/rfc/rfc9728), [RFC 8414](https://www.rfc-editor.org/rfc/rfc8414), [auth.md](https://workos.com/auth-md/docs/auth-md)

## Scope

**Discovery only.** Documents the existing GitHub OAuth → API key flow (and x402). No `POST /agent/auth`, no ID-JAG, no anonymous key issuance.

## Behavior

| Request | Response |
|---------|----------|
| `GET` / `HEAD /auth.md` | `200` + `text/markdown; charset=utf-8` (H1 contains `auth.md`) |
| `GET` / `HEAD /.well-known/oauth-protected-resource` | RFC 9728 PRM JSON |
| `GET` / `HEAD /.well-known/oauth-authorization-server` | RFC 8414 AS JSON + `agent_auth` |
| API `401` (missing/invalid key) | `WWW-Authenticate: Bearer FAKESECRET_g3h4i5j6k7l8m9n0o1p2="…/oauth-protected-resource"` |

### PRM fields

- `resource` → `{APP_URL}/api/v1`
- `authorization_servers` → `["{APP_URL}"]`
- `scopes_supported` → `["api"]`
- `bearer_methods_supported` → `["header"]`
- `resource_name` → `ForgeKit`

### `agent_auth` block

- `skill` → `/auth.md`
- `register_uri` → `/signup` (browser GitHub OAuth)
- `claim_uri` → `/login`
- `identity_types_supported` → `["identity_assertion"]`
- `identity_assertion.assertion_types_supported` → `["verified_email"]`
- `identity_assertion.credential_types_supported` → `["api_key"]`

## Implementation

| Piece | Path |
|-------|------|
| Shared PRM / AS / markdown body | `src/lib/discovery/auth-md.ts` |
| `/auth.md` route | `src/app/auth.md/route.ts` |
| PRM route | `src/app/.well-known/oauth-protected-resource/route.ts` |
| AS route | `src/app/.well-known/oauth-authorization-server/route.ts` |
| 401 `WWW-Authenticate` | `src/lib/api/errors.ts` |
| Markdown skip | `src/lib/markdown/accept.ts` |
| Cross-links | `llms.txt`, `agent.json`, `/docs` |

## Verification

```bash
curl -sI http://localhost:3000/auth.md
# Content-Type: text/markdown; charset=utf-8

curl -s http://localhost:3000/auth.md | head -1
# # auth.md

curl -s http://localhost:3000/.well-known/oauth-protected-resource
# resource, authorization_servers, scopes_supported, bearer_methods_supported

curl -s http://localhost:3000/.well-known/oauth-authorization-server
# issuer matches authorization_servers[0]; agent_auth.skill + register_uri

curl -sI http://localhost:3000/api/v1/screenshot
# WWW-Authenticate includes resource_metadata=...oauth-protected-resource

curl -s -X POST https://isitagentready.com/api/scan \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://useforgekit.dev","enabledChecks":["authMd"]}'
# checks.discovery.authMd.status === "pass"
```
