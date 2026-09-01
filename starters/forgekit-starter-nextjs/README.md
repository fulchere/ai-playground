# Next.js + ForgeKit starter

Capture website screenshots from a Next.js App Router API route.

## Setup

```bash
cp .env.example .env.local
# Add FORGEKIT_API_KEY from https://useforgekit.dev/dashboard
npm install
npm run dev
```

## Usage

```bash
curl -X POST http://localhost:3000/api/screenshot \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

The route calls ForgeKit's async screenshot API and polls until the image is ready.

See [ForgeKit docs](https://useforgekit.dev/docs) for API reference.
