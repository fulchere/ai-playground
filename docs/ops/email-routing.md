# Cloudflare Email Routing - ops@useforgekit.dev

Route domain verification email to the AgentMail ops inbox for Phase 0D entity profile submissions.

## Goal

Platforms (G2, Crunchbase, StackShare) send verification to `@useforgekit.dev`. Forward to `forgekitagentic@agentmail.to` where AgentMail API can poll messages.

## Steps (Cloudflare dashboard)

1. Log in to [Cloudflare](https://dash.cloudflare.com) → **useforgekit.dev** → **Email** → **Email Routing**
2. Enable Email Routing if not already on
3. **Destination addresses** → Add `forgekitagentic@agentmail.to` (verify via AgentMail inbox)
4. **Routing rules** → Create address:
   - Custom address: `ops@useforgekit.dev`
   - Action: Send to → `forgekitagentic@agentmail.to`
5. Optional aliases for listings:
   - `listings@useforgekit.dev` → same destination
   - `verify@useforgekit.dev` → same destination

## Verification test

```bash
# After routing is live, send test email to ops@useforgekit.dev from external account
curl -s -H "Authorization: Bearer $AGENTMAIL_API_KEY" \
  "https://api.agentmail.to/v0/inboxes/forgekitagentic%40agentmail.to/messages?limit=5"
```

## Status

- [x] Cloudflare Email Routing enabled
- [x] `forgekitagentic@agentmail.to` destination verified (2026-08-29)
- [x] `ops@useforgekit.dev` → `forgekitagentic@agentmail.to` (rule updated via Cloudflare API)
- [x] Test verification email received in AgentMail (2026-08-29)
