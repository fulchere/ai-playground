# FastAPI + ForgeKit starter

Async screenshot endpoint using ForgeKit from Python.

## Setup

```bash
cp .env.example .env
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

## Usage

```bash
curl -X POST http://localhost:8000/screenshot \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```
