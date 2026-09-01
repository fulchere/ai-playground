# ForgeKit screenshot API benchmark

Open-source harness to compare screenshot API latency across providers. Use it to reproduce ForgeKit benchmarks cited in comparison pages.

## Quick start

```bash
npm install
FORGEKIT_API_KEY=fk_live_... npm run bench -- --url https://example.com
```

## What it measures

- Time to first byte (job creation)
- Time to completed image URL (async poll)
- Success rate over multiple URLs

## Providers

| Provider | Env var | Notes |
|----------|---------|-------|
| ForgeKit | `FORGEKIT_API_KEY` | Default target |
| Custom | `SCREENSHOT_API_URL` + `SCREENSHOT_API_KEY` | Any compatible REST API |

## Example

```bash
FORGEKIT_API_KEY=fk_live_xxx npm run bench -- \
  --url https://news.ycombinator.com \
  --runs 3 \
  --output results.json
```

Results are written to stdout and optional `--output` file for CI artifacts.

## License

MIT — fork and add providers. Hosted screenshots at [useforgekit.dev](https://useforgekit.dev).
