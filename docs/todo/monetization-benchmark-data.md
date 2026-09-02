# Monetization — Screenshot Benchmark Data Product (Lead #3)

**Rank:** #3 passive-income lead (Sep 2026 research)  
**Strategy:** Turn [`packages/screenshot-benchmark`](../../packages/screenshot-benchmark) into the **commercial standard for screenshot API evaluation** — rights-cleared, reproducible, citable.  
**Shipped OSS:** [screenshot-benchmark-oss.md](../done/screenshot-benchmark-oss.md)

---

## The bet

AI labs and API vendors need **defensible evaluation data**, not more raw screenshots. ForgeKit sits at the generation layer of the screenshot→understanding→action pipeline.

**Avoid:** Scraped web screenshot corpora for resale (legal minefield; ScreenParse 1.4M free).

**Build:** Rights-cleared synthetic HTML→render datasets + cross-vendor benchmark harness.

---

## Why this wins

| Factor | Signal |
|--------|--------|
| **Underserved niche** | Nobody owns "screenshot API quality benchmark" as a paid product |
| **Precedent** | Dynamoi: $9/snapshot for benchmark snapshots via x402 |
| **First-mover data** | GUI agent eval data scarce; labs pay $5K–$100K for evaluation sets |
| **Triple income** | Catalog packs + x402 metered API + GEO/pSEO fuel for comparison pages |
| **Margin** | 10K synthetic screenshots ≈ $50–200 COGS; $10K dataset ≈ 95% gross margin |

---

## Product architecture (four layers)

```
Layer 1: Free OSS (screenshot-benchmark)
  → Lead gen, pSEO citations, GitHub stars
  → Latency metrics today; expand to pixel-diff, LCP, CLS

Layer 2: Paid catalog ($99–$999/yr)
  → Frozen eval packs (URLs, configs, expected outputs)
  → Stripe + license PDF

Layer 3: Enterprise ($5K–$50K)
  → Custom verticals, quarterly refresh, indemnification
  → AWS Data Exchange or direct contract

Layer 4: API metered (x402)
  → POST /benchmark/run — per-eval pricing
  → Agent-native discovery (x402 manifest already shipped)
```

---

## Revenue model

| Scenario | Year 1 | Year 2 | Effort |
|----------|--------|--------|--------|
| OSS only (current) | $0 direct | Marketing ROI | Low |
| + Paid eval packs | $5K–$25K | $25K–$75K | Medium |
| + Enterprise custom | $25K–$100K | $100K–$300K | High |
| + x402 metered API | $2K–$20K | $20K–$100K | Low ongoing |

**Passive quality:** ★★★★ (catalog) — quarterly refresh ~10–15 hrs/mo maintenance.

---

## Existing assets

- [x] `packages/screenshot-benchmark` OSS package
- [x] `pseo:refresh-benchmarks` cron (comparison feature matrices, pricing)
- [x] Comparison pSEO pages with benchmark hooks
- [x] x402 infrastructure for metered endpoints

---

## Backlog

### P1 — Expand OSS harness

- [ ] Add pixel-diff scores vs ground truth
- [ ] LCP timing, layout shift metrics, success/failure labels
- [ ] Cross-vendor comparison mode (ForgeKit vs Urlbox vs ScreenshotOne)
- [ ] Document reproducibility contract (versioned harness + frozen configs)

### P2 — Synthetic corpus

- [ ] Generate 10K rights-cleared synthetic HTML pages (forms, nav, modals, lazy-load)
- [ ] Render via ForgeKit → export {screenshot, DOM tree, a11y tree, bboxes}
- [ ] Legal: license template (commercial training + evaluation; no raw redistribution on base tier)

### P3 — Paid tier launch

- [ ] Stripe eval packs ($99–$499/yr frozen packs)
- [ ] x402 metered `POST /benchmark/run` endpoint
- [ ] Annual "State of Screenshot API Performance" gated report (email capture)
- [ ] License PDF + self-serve checkout

### P4 — Enterprise distribution

- [ ] AWS Data Exchange listing (S3 revisions + metered API)
- [ ] PDF rendering fidelity dataset (adjacent product)
- [ ] Outreach to 2–3 GUI/document AI buyers

---

## pSEO + GEO synergy

- Live benchmark tables on `/compare/*` pages → +40% citation visibility (Princeton GEO)
- Original data makes comparison pages citable in ChatGPT/Perplexity
- Free OSS drives GitHub stars → agent discovery → API signups

---

## Risks

| Risk | Mitigation |
|------|------------|
| Open-source commoditization (ScreenParse, BigDocs) | Sell evaluation + provenance, not scale |
| Legal challenge on real-URL screenshots | Synthetic-first generation |
| Dataset staleness | Quarterly refresh subscription model |
| Labs build eval in-house | Sell reproducibility + cross-vendor comparison |

---

## Success metrics

| Metric | Target (12 months) |
|--------|-------------------|
| OSS GitHub stars / citations | Trending up |
| Paid eval pack subscribers | 10–50 |
| x402 benchmark API calls/mo | >100 |
| Enterprise data deals | 0–2 |
| Comparison page GEO citation rate | Measurable lift via Otterly |

---

## Key sources

- [Dynamoi data license ($9/snapshot)](https://dynamoi.com/data-license)
- [SymageDocs synthetic document model](https://symagedocs.ai/)
- [ScreenParse v2 (Hugging Face)](https://huggingface.co/datasets/docling-project/screenparse)
- Internal: [screenshot-benchmark-oss.md](../done/screenshot-benchmark-oss.md)
