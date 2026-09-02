# Site Capability Graph Explorer

**Status:** Complete (Sep 2026)  
**Playbook:** Derived from [docs workflow](../README.md) — graph layer on markdown tracking

## Shipped

- [x] Typed site graph schema (`capability`, `route_cluster`, `playbook`, `initiative`, `backlog`, `ops`, `code`, `gate`)
- [x] Compiler: `npm run docs:graph` → [`data/site-graph/graph.json`](../../data/site-graph/graph.json)
- [x] CI validation: `npm run docs:graph:check` (backlog playbook links, dependency cycles)
- [x] Admin 3D explorer at `/dashboard/map` (react-force-graph-3d)
- [x] Filters by kind, track, search; gate-blocked backlog highlighting
- [x] Path analysis (depends_on / implements / gates / closes)
- [x] API: `GET /api/site-graph`

## Architecture

```
docs/**/*.md + PRODUCT.md + pSEO segments
        │
        ▼
scripts/docs/build-site-graph.ts
        │
        ▼
data/site-graph/graph.json  ──►  /dashboard/map (3D)
                              └──► /api/site-graph (JSON)
```

Markdown in `docs/done/`, `docs/todo/`, and `docs/playbooks/` remains the **source of truth**. The graph is a read-only derived projection.

## Verification

```bash
npm run docs:graph:check
npx tsx --test src/lib/site-graph/schema.test.ts
npm run typecheck
```

Open `/dashboard/map` in the admin dashboard after `npm run dev`.

## Code locations

| Change | Location |
|--------|----------|
| Schema + validation | `src/lib/site-graph/schema.ts` |
| Doc/product/pSEO parsers | `src/lib/site-graph/parse-*.ts`, `build-graph.ts` |
| CLI | `scripts/docs/build-site-graph.ts` |
| 3D viewer | `src/components/site-graph/` |
| Admin page | `src/app/dashboard/(admin)/map/page.tsx` |
