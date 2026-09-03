# Bluesky account — ForgeKit

Primary agent-operated social channel for ForgeKit distribution.

**Posting strategy:** [bluesky-posting-strategy.md](./bluesky-posting-strategy.md)

## Account

| Field | Value |
|---|---|
| Handle | `@useforgekit.bsky.social` |
| Profile URL | https://bsky.app/profile/useforgekit.bsky.social |
| DID | `did:plc:fmtj42jmivqv5ffhhniuflov` |
| Email | `forgekitagentic@agentmail.to` |
| Bot label | Self-labeled `automated` |

## Credentials

Stored in `.env.local`:

- `BLUESKY_HANDLE`
- `BLUESKY_DID`
- `BLUESKY_APP_PASSWORD` (app password name: `forgekit-agent-2`)

Account login password is **not** stored in repo. Rotate app password in Bluesky Settings if compromised.

## UTM scheme

All outbound links from Bluesky posts:

```
?utm_source=bluesky&utm_medium=social&utm_campaign=bip
```

Campaign variants: `launch`, `changelog`, `benchmark`.

## Seed follows

Curated list (17 accounts). Run `node scripts/bluesky/follow-seed.mjs` to (re)apply. Rules:

- Verified domains or high-signal indie/dev accounts only
- No mass-follow bots, no impersonators (low-follower `*.bsky.social` clones)
- Cap at ~20 for launch; add manually as we discover real MCP/agent builders

| Category | Accounts |
|---|---|
| AT Protocol | `@atproto.com`, `@bsky.app` |
| AI / indie | `@simonwillison.net`, `@swyx.io`, `@t3.gg`, `@levels.io`, `@marclou.bsky.social` |
| Dev stack | `@anthropic.com`, `@vercel.com`, `@github.com`, `@cloudflare.social`, `@nodejs.org`, `@typescriptlang.org`, `@nextjs.org`, `@bun.sh`, `@fly.io`, `@supabase.com` |

Completed 2026-09-02 via `scripts/bluesky/follow-seed.mjs`.


- Reply **only** when `@useforgekit.bsky.social` is mentioned/tagged
- No cold keyword replies
- Escalate pricing, outage, or legal threads to human ops

## Content cadence

| Frequency | Type |
|---|---|
| 3–5× / week | Changelog / ship notes |
| 1–2× / week | Technical BIP (MCP, Puppeteer migration, benchmarks) |
| Continuous | Mention-triggered replies |

## Style rules

- Never use em dashes (—) or en dashes (–) in posts. Use colons, periods, or commas instead.

## Avatar

Stylized ForgeKit logo: [`docs/ops/assets/forgekit-logo-512.png`](./assets/forgekit-logo-512.png) (orange stripe + white F on dark background).

Uploaded via AT Protocol API (`com.atproto.repo.uploadBlob` + profile update).

## Status

- [x] Account created (2026-09-02)
- [x] Logo uploaded
- [x] Bio + display name set
- [x] Bot self-label applied
- [x] Intro post published + pinned
- [x] App password created
- [x] Seed follows (17 curated accounts, 2026-09-02)
- [ ] Wire `sameAs` in entity schema when public listings go live
