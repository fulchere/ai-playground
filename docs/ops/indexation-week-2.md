# Indexation week 2 baseline

**Week of:** 2026-08-29  
**Domain age:** ~3 days  
**Prior:** [indexation-week-1.md](./indexation-week-1.md) (0% index rate, 7 URLs inspected)

---

## GSC snapshot

| Metric | W1 | W2 |
|--------|----|----|
| Clicks | 0 | 0 |
| Impressions | 0 | 0 |
| Indexed pages | 0 | TBD |
| Sitemap URLs submitted | sitemap.xml | sitemap.xml |

**Note:** Zero impressions expected for a new `.dev` domain. Not a failure signal until week 4+.

---

## URL Inspection batch (priority hubs)

Inspect in GSC → URL Inspection → Request indexing:

1. `https://useforgekit.dev/`
2. `https://useforgekit.dev/docs`
3. `https://useforgekit.dev/comparisons`
4. `https://useforgekit.dev/comparisons/puppeteer-vs-forgekit`
5. `https://useforgekit.dev/pdf/html-to-pdf`
6. `https://useforgekit.dev/screenshots/google-com`
7. `https://useforgekit.dev/tools/screenshot`
8. `https://useforgekit.dev/tools/og`
9. `https://useforgekit.dev/alternatives`
10. `https://useforgekit.dev/integrations`
11. `https://useforgekit.dev/best-api`
12. `https://useforgekit.dev/privacy`
13. `https://useforgekit.dev/terms`
14. `https://useforgekit.dev/workflows`
15. `https://useforgekit.dev/openapi.json`

---

## Engineering shipped (W2)

- Unique metadata + canonicals on `/` and `/docs`
- `noindex` status enforced in `buildPseoMetadata`
- `/privacy`, `/terms`, `/workflows` added to sitemap static segment
- Playground-only anonymous demo (`X-ForgeKit-Playground`) so x402 routes return 402 for CDP Bazaar

---

## Next week

- Re-run orphan check after publish batch
- Log GSC coverage report
- Do not expand pSEO until ≥50% indexation on pilot cohort
