# Deploying Wire

## 1. Database (Supabase, free tier)

Create a project, then in the SQL editor run `db/migrations/001_init.sql`.
pgvector and pgcrypto are available on the free tier; the migration enables them.

Copy the **connection pooler** URI (port 6543) as `DATABASE_URL` — the app sets
`prepare: false`, which is what the transaction pooler requires.

## 2. App (Vercel, free tier)

Import the repo and set environment variables:

| var | required | notes |
|---|---|---|
| `DATABASE_URL` | yes | Supabase pooler URI |
| `GROQ_API_KEY` | yes* | primary summarizer |
| `GEMINI_API_KEY` | yes* | embeddings + summarizer failover |
| `CRON_SECRET` | yes | shared secret for `/api/pipeline/tick` |
| `ADMIN_PASSWORD` | yes | gates `/admin` |

\* At least one LLM key is needed for summaries. `GEMINI_API_KEY` is also what
provides real embeddings; without it clustering falls back to a hashed lexical
embedder and quality drops measurably.

## 3. Scheduling — the part that actually needs care

**Vercel's Hobby plan runs cron once per day.** It cannot meet the ≤15-minute
requirement, so scheduling lives outside Vercel. Three independent triggers hit
the same idempotent endpoint:

1. **Supabase `pg_cron`** every 5 min — primary. Run `db/migrations/002_scheduler.sql`
   after setting `app.site_url` and `app.cron_secret`.
2. **cron-job.org** every 5 min — free, 1-minute floor. Add a job for
   `https://<deploy>/api/pipeline/tick?trigger=cron-job-org` with header
   `Authorization: Bearer <CRON_SECRET>`.
3. **GitHub Actions** every 10 min — backstop, and a public record that the
   pipeline is automated. Set repo secrets `SITE_URL` and `CRON_SECRET`.

Verify at `/status`, which goes unhealthy past 20 minutes without a completed run.

## 4. First run

```
curl -H "Authorization: Bearer $CRON_SECRET" \
  "https://<deploy>/api/pipeline/tick?trigger=manual"
```

The first tick ingests but may not finish embedding — Gemini's free embedding
quota is a recovering per-minute limit, so the backlog drains over the next few
ticks by design.
