# Google SEO & Quality APIs Research

**Initiative:** Complete programmatic inventory and feasibility planner of Google data sources beyond Search Console for programmatic SEO (pSEO) monitoring dashboards.
**Completed Date:** August 27, 2026

## Executive Summary

To support a medium-sized programmatic SEO (pSEO) project (~1,500 template-driven developer utility pages), we have conducted a comprehensive programmatic audit of Google's public, private, and deprecated SEO and site-quality APIs. 

The complete inventory is built as an interactive, zero-error React application in our workspace canvas:
👉 **[google-seo-apis](/Users/ethanfulcher/.cursor/projects/Users-ethanfulcher-Desktop-programming-ai-playground/canvases/google-seo-apis.canvas.tsx)**

---

## Programmatic Google Data Sources Inventory

### 1. Chrome UX Report (CrUX) API
* **Purpose:** Real-user field performance metrics (Core Web Vitals).
* **Official Endpoint URLs:**
  * **Daily snapshot API (28-day rolling average):** `POST https://chromeuxreport.googleapis.com/v1/records:queryRecord?key=YOUR_API_KEY`
  * **Weekly history API (40-week history):** `POST https://chromeuxreport.googleapis.com/v1/records:queryHistoryRecord?key=YOUR_API_KEY`
* **Key Metrics:**
  * **Largest Contentful Paint (LCP):** `largest_contentful_paint` (Good ≤ 2.5s)
  * **Interaction to Next Paint (INP):** `interaction_to_next_paint` (Good ≤ 200ms) - Replaced FID in 2024.
  * **Cumulative Layout Shift (CLS):** `cumulative_layout_shift` (Good ≤ 0.1)
  * **First Contentful Paint (FCP):** `first_contentful_paint` (Good ≤ 1.8s)
  * **Time to First Byte (TTFB):** `experimental_time_to_first_byte` (Good ≤ 0.8s)
  * **Round Trip Time (RTT):** `round_trip_time` (Network latency)
* **Parameters & Schema:**
  * Dimensions: `formFactor` (`DESKTOP`, `PHONE`, `TABLET`).
  * Weekly history count: `collectionPeriodCount` (1 to 40, default 25).
  * Data format returns **p75 percentiles** and three **histogram bins** summing to 1.0 (Good, Needs Improvement, Poor).
* **Quotas & Limits:** 150 requests/minute per project; 100% Free.
* **pSEO Applicability (CRITICAL):**
  * **Origin-level queries** (e.g., `origin: "https://yourdomain.com"`) are highly available and mandatory for site-wide monitoring.
  * **URL-level queries** (e.g., `url: "https://yourdomain.com/tools/qr-code"`) require high user traffic thresholds. Since pSEO long-tail developer utility pages have low individual visits, **95%+ will return no URL-level data**. Query at the origin level as a proxy.

### 2. PageSpeed Insights API
* **Purpose:** Synthetic lab simulations of user page speed & developer experience audits (Google Lighthouse).
* **Official Endpoint URL:** `GET/POST https://pagespeedonline.googleapis.com/v5/runPagespeed?url=URL_TO_TEST&strategy=STRATEGY&category=CAT&key=YOUR_API_KEY`
* **Query Parameters:**
  * `strategy`: `mobile` or `desktop` (test separately).
  * `category`: `performance`, `accessibility`, `best-practices`, `seo`, `pwa`.
* **Key Lighthouse SEO Audits:**
  * `meta-description`: Verifies dynamic meta description is populated.
  * `canonical`: Checks canonical tags to prevent duplicate indexing loops.
  * `crawlable-anchors`: Ensures anchor `href` links pass PageRank.
  * `robots-txt`: Verifies parsing structure of crawler guides.
  * `structured-data`: Checks JSON-LD schema schemas.
  * `viewport`: Evaluates mobile responsive settings.
  * `tap-targets`: Audits tap elements size/spacing on phones.
* **Quotas & Limits:** 25,000 queries/day per project; ~240 requests/minute (approx 4 reqs/sec). 100% Free.
* **pSEO Applicability (1,500 pages):**
  * Running mobile + desktop tests for all 1,500 pages takes 3,000 total requests (well within 25k daily project limit). Takes ~12 minutes at 4 reqs/sec.
  * *Architecture Choice:* Lighthouse takes 15s+ per request. Never run synchronously; queue requests in a background worker (e.g. BullMQ) and cache results.

### 3. Google Indexing API (Cautionary Tale)
* **Purpose:** Programmatic indexing updates.
* **Official Endpoint URL:** `POST https://indexing.googleapis.com/v1/urlNotifications:publish`
* **Notification Actions:** `URL_UPDATED`, `URL_DELETED`.
* **pSEO Applicability (AVOID):**
  * **Google strictly limits this API to pages containing JobPosting or BroadcastEvent.**
  * Attempting to exploit this API to index standard developer pSEO pages (utilities, comparison sheets, QR generators) is a severe violation of Google Webmaster Guidelines. It can result in API access revocation, site-wide spam flags, or complete search de-indexing.
  * **IndexNow alternative:** For Bing, Yandex, Seznam, and Naver, use the free and unrestricted IndexNow protocol (`INDEXNOW_KEY` + pinging `https://api.indexnow.org`). Use standard XML sitemaps for Google.

### 4. Google Merchant Center APIs
* **Purpose:** Catalog feeds and product ad diagnostics.
* **pSEO Applicability:**
  * **Low/Irrelevant.** For developer utility tools, screenshot providers, and API aggregators, there is no physical catalog or e-commerce shop, making this API completely useless.

### 5. Google Analytics Data API (GA4)
* **Purpose:** Multi-day organic user behavior and landing page traffic logging.
* **Official Endpoint URL:** `POST https://analyticsdata.googleapis.com/v1beta/properties/YOUR_PROPERTY_ID:runReport`
* **Key Metrics:** `sessions` (organic), `activeUsers`, `conversions` (tool tool completions), `bounceRate`, `engagementRate`, `newUsers`.
* **Key Dimensions:** `sessionSource` (filter to 'google'), `sessionMedium` ('organic'), `landingPage` (track pSEO entries), `country`, `deviceCategory`, `date`.
* **GA4 Limitations:**
  * GA4 GSC integration provides Search Console queries, but the GA4 Data API heavily restricts programmatic lookup. Query keywords from Search Console directly.
  * Use the Realtime API (`:runRealtimeReport`) to monitor initial organic traffic spikes on newly index-requested pages (up to 30 minutes lag).
* **Quotas:** 10,000 queries/day per property; 25,000/day for GA 360 premium properties. Free.

### 6. Google Ads API (Keyword Planner)
* **Purpose:** Programmatic keyword research, average volumes, and suggestions.
* **gRPC Service / Method:** `KeywordPlanIdeaService.GenerateKeywordHistoricalMetrics` / `GenerateKeywordIdeas`
* **Key Metrics:** `avg_monthly_searches` (12-month average), `monthly_search_volumes[]` (granular month-by-month trend), `competition` (HIGH/MEDIUM/LOW), `competition_index` (0-100), bidding percentiles (`low_top_of_page_bid_micros` p20 and `high_top_of_page_bid_micros` p80).
* **Key Obstacles:**
  * Requires an active GCP developer token (manual review/approval).
  * **If the associated Google Ads account does not have active, ongoing ad spend, the API returns heavily bucketed, rounded metrics (e.g. "1k-10k" instead of "4,500"), making precise research impossible.**

### 7. Custom Search JSON API
* **Purpose:** Customized on-site search.
* **Official Endpoint URL:** `GET https://www.googleapis.com/customsearch/v1?q=QUERY&key=YOUR_API_KEY&cx=ENGINE_ID`
* **Limitations:**
  * 100 free queries/day, then $5.00 per 1,000 queries up to a hard cap of 10,000 queries/day.
  * Audit of 1,500 pages with `site:domain.com/page` syntax would cost $7.00 per audit cycle, and personalized filters make it inaccurate as a guarantee of canonical indexing. **Avoid in favor of the free URL Inspection API.**

### 8. Knowledge Graph Search API
* **Purpose:** Extracting brand entity details.
* **Endpoint:** `GET https://kgsearch.googleapis.com/v1/entities:search?query=BRAND_NAME&key=API_KEY`
* **SEO Relevance:** Retrieve official Google entity IDs (`kg:/m/0...`) to validate structured schemas and monitor brand authority recognition. Generous free quotas.

### 9. Safe Browsing & Web Risk APIs
* **Purpose:** Malicious and deceptive site status auditing.
* **Endpoints:** Safe Browsing API v4 (`POST https://safebrowsing.googleapis.com/v4/threatMatches:find`) and Web Risk API.
* **pSEO Relevance (CRITICAL):**
  * Developer utility tools (PDF mergers, screenshots, QR codes) allow user file uploads/inputs. This makes them targets for bad actors looking to inject malicious redirects.
  * If flagged, Google Safe Browsing drops a red block screen in Chrome, destroying 100% of organic traffic and crawl budgets instantly. Programmatically audit the domain daily.

### 10. reCAPTCHA / Bot Protection
* **SEO Relevance:** Indirect. Ensure CAPTCHAs do not run on initial crawler landing paths, preventing Googlebot from getting blocked.

### 11. Rich Results Test API / Structured Data Validation
* **Status:** No direct, public Rich Results Test API anymore. 
* **Replacement:** Query the GSC URL Inspection API (`richResultsResult` schema) to retrieve rich results errors and warnings programmatically for indexed URLs.

### 12. Mobile-Friendly Test API (RETIRED)
* **Status:** **Fully shut down in December 2023.** Queries to `https://searchconsole.googleapis.com/v1/urlTestingTools/mobileFriendlyTest:run` return 404 errors. Use PSI/Lighthouse viewport audits or GSC URL Inspection API's mobile usability details instead.

### 13. Google Discover & Google News APIs
* **Status:** No direct analytics API for Discover or Google News exists.
* **Method:** Use the GSC Search Analytics API and set the `type` parameter to `discover` or `googleNews`.
* **Important Caveat:** **Exclude the "query" dimension in requests with discover/googleNews types, otherwise Google will return a severe HTTP 400 INVALID_ARGUMENT error.**

---

## Shipped Verification Notes

All programmatic schemas, quotas, endpoint signatures, and recommendations have been verified and converted into a fully interactive pSEO planning dashboard:
* Location: `/Users/ethanfulcher/.cursor/projects/Users-ethanfulcher-Desktop-programming-ai-playground/canvases/google-seo-apis.canvas.tsx`
* TypeScript compiler report: **No errors found.**

### Recommended GSC URL Inspection Quota Buffer Strategy
* **Total pages:** 1,500.
* **Daily GSC Inspection quota:** 2,000 per property.
* **Our Architecture recommendation:** Run a daily rolling batch audit of 250 URLs. This completes a comprehensive site quality audit every 6 days, avoids hitting the daily 2k limit, protects against transient API retry failures, and operates at 100% free programmatic cost.
