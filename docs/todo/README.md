# Backlog

Work derived from playbooks that is **not yet done** or only partially implemented. Each file links back to the source playbook.

| Track | File | Priority |
|-------|------|----------|
| Performance (CWV + assets) | [performance-and-assets.md](./performance-and-assets.md) | P1–P2 |
| pSEO operations & phase 2 | [pseo-operations.md](./pseo-operations.md) | P2–P3 (monitoring shipped) |
| Growth & conversion | [growth-and-conversion.md](./growth-and-conversion.md) | P3 scale only |

## Suggested order

1. **Indexation ramp** — weekly ops in [ops/README.md](../ops/README.md); pilot gate ≥70% before prune/enrich at scale
2. **CWV pass on tool hubs** — shipped [done/cwv-tool-hubs-pass.md](../done/cwv-tool-hubs-pass.md)
3. **pSEO P2 remainder** — quarterly prune execute (after gate), i18n eval (`publish_queue` shipped — [done/pseo-publish-queue.md](../done/pseo-publish-queue.md))
4. **Growth P3** — expansion emails shipped [done/expansion-revenue-emails.md](../done/expansion-revenue-emails.md); G2 claim [ops/g2-listing-checklist.md](../ops/g2-listing-checklist.md)
5. **Optional DB-at-build** — only if JSON drift becomes a problem

Move items to [`../done/`](../done/) when shipped and add a dated record file.
