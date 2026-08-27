# Expansion revenue emails

Shipped Growth P3 usage-velocity expansion emails with Phase 0 deliverability compliance.

## What shipped

### Phase 0 — Deliverability

- Tables: `marketing_opt_out`, `email_suppressions`, `email_unsubscribe_tokens`
- `GET/POST /api/email/unsubscribe` — RFC 8058 one-click unsubscribe
- `POST /api/resend/webhook` — bounce/complaint → `email_suppressions`
- Marketing sends: opt-out check, `List-Unsubscribe` headers, footer link in `BaseEmail`

### Velocity trigger

RPC `growth_velocity_candidates(p_limit)` selects free-tier (`developer`) users where:

- `this_week_calls >= 100`
- Instant surge: `this_week > last_week * 1.5`
- OR sustained surge: `two_week_avg > prior_week * 1.5`
- Not opted out / suppressed
- No velocity email in last 14 days

### 2-email sequence

| Template | Timing | Cron priority |
|----------|--------|---------------|
| `expansion-velocity` | On trigger | First (daily 09:00 UTC) |
| `expansion-velocity-followup` | T+3d if still free tier | Second |

### Files

| Path | Purpose |
|------|---------|
| `supabase/migrations/20260831000000_email_compliance.sql` | Opt-out + suppressions |
| `supabase/migrations/20260831000001_growth_velocity_candidates.sql` | Velocity RPC |
| `src/lib/email/unsubscribe.ts` | Token + suppression helpers |
| `src/lib/email/velocity.ts` | Candidate queries |
| `src/app/api/email/unsubscribe/route.ts` | Unsubscribe endpoint |
| `src/app/api/resend/webhook/route.ts` | Resend webhook |
| `src/lib/email/templates/expansion-velocity.tsx` | T+0 template |
| `src/lib/email/templates/expansion-velocity-followup.tsx` | T+3d template |
| `src/app/api/cron/email/route.ts` | Velocity sends before lifecycle |
| `src/components/dashboard/VelocityCandidatesCard.tsx` | Admin dry-run count |
| `scripts/email/test-velocity.mjs` | RPC preview script |

## Env vars (Vercel)

| Variable | Purpose |
|----------|---------|
| `UNSUBSCRIBE_SECRET` | HMAC for unsubscribe tokens |
| `RESEND_WEBHOOK_SECRET` | Svix signing secret (`whsec_...`) |

Register Resend webhook: `https://useforgekit.dev/api/resend/webhook`

## Verification

```bash
npm run typecheck
npm run build
node scripts/email/test-velocity.mjs
```

```sql
select template, count(*),
  count(*) filter (where skip_reason is null) as sent
from email_sends
where template like 'expansion-%'
group by 1;

select * from growth_velocity_candidates(5);
```

## Playbook reference

[growth-loops-playbook.md](../playbooks/growth-loops-playbook.md) §4 — `velocity_accelerating` trigger (refined with min 100 calls + sustained surge).
