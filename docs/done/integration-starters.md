# Integration starters (Next.js, Express, FastAPI)

**Shipped:** 2026-09-01  
**Source:** HN Show monetization plan — reduce time-to-first-call for comparison/integration traffic

## What shipped

Three copy-paste starter projects under [`starters/`](../../starters/):

| Starter | Path | Stack |
|---------|------|-------|
| Next.js | `starters/forgekit-starter-nextjs` | App Router API route (`app/api/screenshot/route.ts`) |
| Express | `starters/forgekit-starter-express` | Node.js REST server |
| FastAPI | `starters/forgekit-starter-fastapi` | Python async app |

Index and usage notes: [`starters/README.md`](../../starters/README.md).

pSEO integration pages reference these paths via `STARTER_REPO_URLS` in [`src/lib/pseo/templates.ts`](../../src/lib/pseo/templates.ts) until separate public repos are published.

## Verify

```bash
ls starters/forgekit-starter-{nextjs,express,fastapi}
grep STARTER_REPO_URLS src/lib/pseo/templates.ts
```

## Notes

- Each starter expects `FORGEKIT_API_KEY` (or equivalent env) from [useforgekit.dev/dashboard](https://useforgekit.dev/dashboard).
- Starters are in-repo, not separate GitHub repos yet.
