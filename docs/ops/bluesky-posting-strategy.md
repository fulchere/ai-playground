# Bluesky posting strategy — ForgeKit

Primary channel: `@useforgekit.bsky.social`. Goal: qualified developer/agent-builder awareness and first conversations, not volume.

Account ops: [bluesky-account.md](./bluesky-account.md)

## Objectives (first 30 days)

1. **First reply** within 14 days (mention-triggered Q&A, setup help, or technical pushback)
2. **10+ posts** that are useful standalone (not promo spam)
3. **Measurable clicks** via UTM to `/docs`, `/mcp`, or `/tools/*`
4. **Zero ToS incidents** (no cold replies, no cross-post firehose)

## Audience

| Segment | What they care about | Hook |
|---|---|---|
| Cursor / Claude Code users | MCP, no browser farm | `capture_screenshot` in one tool call |
| SaaS devs replacing Puppeteer | Ops burden, cost | One API vs headless Chrome |
| Agent builders | x402, pay-per-call | QR/OG without signup |
| Indie hackers | Free credits, ship fast | 1,000 credits, playgrounds |

## Content pillars

| Pillar | Share of posts | Example angle |
|---|---|---|
| Agent-ready | 30% | MCP setup, x402, tool list |
| No Puppeteer | 25% | Migration, latency, ops |
| One credit pool | 15% | Credit weights, vendor consolidation |
| Ship notes | 20% | Real changelog, no hype |
| Honest benchmarks | 10% | Methodology link, no fake traction |

## Style (non-negotiable)

- Dense, calm, tool-first (match PRODUCT.md)
- **No em dashes or en dashes.** Use colons, periods, commas.
- No Supercharge / Unlock / Seamless / Trusted by
- No fake numbers, customers, or testimonials
- Links always carry UTM: `?utm_source=bluesky&utm_medium=social&utm_campaign={launch|bip|changelog|benchmark}`
- Soft CTA: docs or playground, not "sign up now"
- End engagement posts with: `Mention @useforgekit.bsky.social for help.`

## Launch sequence (week 1)

Post at most **once every 4 hours** during launch week. Skip a slot if nothing new to say.

| Slot | Post type | Draft |
|---|---|---|
| 0 (done) | Intro, pinned | ForgeKit one-liner + MCP + free credits |
| 1 | MCP hook | Cursor MCP setup, link `/mcp` |
| 2 | Puppeteer migration | "Still running headless Chrome for screenshots?" |
| 3 | Credit pool | Six utilities, one key, weights table in thread reply if asked |
| 4 | Question | Poll-style: local Puppeteer vs API? (invite mentions) |
| 5 | Benchmark | Link `/benchmarks/screenshot-api`, methodology only |
| 6 | x402 | Pay-per-call QR/OG without account |
| 7 | Playground | `/tools/screenshot` try-before-buy |

## Steady state (week 2+)

| Day | Content |
|---|---|
| Mon | Metric or ship note (only real numbers) |
| Tue | Technical tip (MCP, PDF, OG) |
| Wed | Customer-neutral win ("a user reported…" only if real) |
| Thu | Challenge or lesson (outage postmortem, tradeoff) |
| Fri | Feature preview or question to audience |

3–5 posts/week total. Prefer quality over cadence.

## Seed follows (launch)

Follow a small curated set so the home feed has signal and the account looks intentional, not abandoned. See [bluesky-account.md](./bluesky-account.md#seed-follows). Do not mass-follow. Add new accounts manually when we find real MCP/agent builders with verified presence.


When `@useforgekit.bsky.social` is mentioned:

1. **Read the full thread** before replying
2. **Answer the question first**, link second
3. **One link max** per reply, with UTM
4. **No cold promo** in unrelated threads
5. **Escalate to human** if: pricing dispute, outage, legal, angry customer

Reply templates (adapt, do not copy verbatim):

- **Setup help:** "Happy to help. For Cursor: install MCP from useforgekit.dev/mcp, add your fk_live key. First call is capture_screenshot with url + apiKey in env."
- **Puppeteer comparison:** "ForgeKit runs Browserless for you. Tradeoff: less control, no Chrome ops. Good fit when you want an artifact, not a browser farm."
- **Pricing:** "1,000 free credits at signup. Screenshot = 1 credit, PDF = 2.5. Packs from $5. Full table in docs."

## Loop until first reply

Monitor script: `scripts/bluesky/monitor-replies.mjs`

- Poll `app.bsky.notification.listNotifications` every 30 minutes
- Trigger on new `mention` or `reply` from another user
- On trigger: agent drafts reply per playbook above, posts mention-only response
- After first reply handled: switch to steady-state cadence (no tight poll loop)

## Success metrics

| Metric | Target (30d) |
|---|---|
| Posts published | ≥10 |
| First mention/reply | ≤14 days |
| UTM clicks (Plausible/GA if wired) | any non-zero |
| Followers | organic, no mass-follow |
| Blocks/reports | 0 |

## Do not

- Cold reply-guy on "screenshot API" posts
- Identical cross-posts to X/Reddit same hour
- Post more than 1×/4h in launch week
- Use em dashes
- Invent traction
