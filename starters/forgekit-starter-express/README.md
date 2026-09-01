# Express + ForgeKit starter

Screenshot API endpoint using ForgeKit's managed screenshot service.

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

## Usage

```bash
curl -X POST http://localhost:4000/screenshot \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```
