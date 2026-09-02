# Bing Webmaster Tools + IndexNow checklist

Ops runbook for `https://useforgekit.dev`. Closes backlog item in [pseo-operations.md](../todo/pseo-operations.md).

**Canonical host:** `useforgekit.dev` (apex HTTPS, no `www`)  
**IndexNow key:** `INDEXNOW_KEY` env var → served at `https://useforgekit.dev/{INDEXNOW_KEY}.txt` via Next.js rewrite  
**Ping path:** `src/lib/pseo/indexnow.ts`, `npm run pseo:indexnow`

---

## 1. Add site in Bing Webmaster Tools

- [x] Sign in at [bing.com/webmasters](https://www.bing.com/webmasters/) (Google account, 2026-09-02)
- [x] **Add site:** `https://useforgekit.dev` via **Import from Google Search Console**
- [x] Verified via GSC import (one-click)
- [x] Submit sitemap: `https://useforgekit.dev/sitemap.xml` — status **Processing** (submitted 2026-09-02)

---

## 2. IndexNow key (no separate Bing registration)

IndexNow does **not** use **Settings → API Access** (that key is for the legacy Bing URL Submission API).

- [x] `INDEXNOW_KEY` set in Vercel production (generated via `npm run pseo:setup-vercel-env`)
- [x] Key file live at `https://useforgekit.dev/{INDEXNOW_KEY}.txt` (rewrite → `/api/indexnow-key`)
- [x] After first production ping, confirm receipts in Bing WMT (API 200 confirmed; dashboard populates within hours)

**Key rules (IndexNow spec):**

- 8–128 chars; `[a-zA-Z0-9-]` only
- File body = key string only (no BOM, no trailing newline required but body must match)
- `Content-Type: text/plain`; HTTP 200 with **no redirect**
- `host` in API payload = `useforgekit.dev` (must match submitted URL host)

---

## 3. Confirm submissions in Bing WMT

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/)
2. Select site **`https://useforgekit.dev`**
3. Left nav → **URL Submission** → **IndexNow** tab
4. Confirm submitted URLs appear with timestamps (dashboard may lag; API 200 confirmed 2026-09-02)

| API status | Meaning in log |
|------------|----------------|
| **200** | Accepted and key verified |
| **202** | Accepted; key verification pending (normal on first ping) |
| **403** | Key file missing, wrong content, or blocked |
| **422** | URL host mismatch or invalid URL format |

Also check:

- [ ] **URL Inspection** on a recently pinged pSEO URL (crawl/index status) — check after sitemap finishes processing
- [ ] **Crawl** activity correlates with publish batches / `pseo:indexnow` runs

---

## 4. Verification commands

Set key locally (do not commit):

```bash
export INDEXNOW_KEY="$(grep '^INDEXNOW_KEY=' .env.local | cut -d= -f2 | tr -d '\"')"
export BASE="https://useforgekit.dev"
```

### Key file

```bash
# Status + headers (must be 200, no 301/302)
curl -sI "${BASE}/${INDEXNOW_KEY}.txt"

# Body must equal key exactly
curl -s "${BASE}/${INDEXNOW_KEY}.txt" | diff - <(printf '%s' "$INDEXNOW_KEY") && echo "key file OK"

# Content-Type check
curl -sI "${BASE}/${INDEXNOW_KEY}.txt" | grep -i content-type
# expect: text/plain
```

### Single-URL ping (GET)

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  "https://api.indexnow.org/indexnow?url=$(python3 -c "import urllib.parse; print(urllib.parse.quote('${BASE}/', safe=''))")&key=${INDEXNOW_KEY}"
# expect: 200 (or 202 on first verification)
```

### Batch ping (POST) — matches app behavior

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  -X POST "https://api.indexnow.org/indexnow" \
  -H "Content-Type: application/json" \
  -d "$(jq -n \
    --arg host "useforgekit.dev" \
    --arg key "$INDEXNOW_KEY" \
    --arg kl "${BASE}/${INDEXNOW_KEY}.txt" \
    --arg url "${BASE}/" \
    '{host: $host, key: $key, keyLocation: $kl, urlList: [$url]}')"
# expect: 200
```

### Repo helper

```bash
npm run pseo:indexnow
# prints: IndexNow: 200 - pinged N URLs
```

### robots.txt (key path must not be blocked)

```bash
curl -s "${BASE}/robots.txt" | grep -E 'Disallow.*\.txt'
# expect: no matches (we only disallow /api/, /dashboard, /auth/)
```

---

## 5. Manual key vs Bing-generated key

| Approach | Recommendation for ForgeKit |
|----------|----------------------------|
| **Manual key** (`openssl rand -hex 16` or `setup-vercel-env.mjs`) | **Use this** — already deployed; key in Vercel env + dynamic route |
| **Bing WMT “generate key”** (some CMS/plugin flows) | Skip — would require replacing `INDEXNOW_KEY` and redeploying key route |
| **Settings → API Access key** | Different product (legacy URL Submission API); not needed for IndexNow |

---

## 6. Ongoing ops

| Cadence | Action |
|---------|--------|
| After publish batch | Confirm IndexNow ping in worker logs / `publish-worker` |
| Weekly (indexation ops) | Bing WMT → URL Submission → IndexNow: receipts for new URLs |
| On key rotation | Update Vercel `INDEXNOW_KEY`, redeploy, re-ping, verify 200 in WMT |
| After production deploy | GHA triggers `/api/cron/pseo-indexnow` — see [indexnow-deploy.md](./indexnow-deploy.md) |

---

## Related

- [pseo-monitoring-and-crons.md](../done/pseo-monitoring-and-crons.md)
- [indexation-gates.md](./indexation-gates.md)
- [IndexNow spec](https://www.indexnow.org/documentation)
- [Bing URL Submission help](https://www.bing.com/webmasters/help/url-submission-62f2860b)
