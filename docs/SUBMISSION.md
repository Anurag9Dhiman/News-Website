# Wire — submission note

**Live site:** https://wire-3ggq.onrender.com
**Admin dashboard:** https://wire-3ggq.onrender.com/admin?key=ADMIN_PASSWORD_HERE
**Repository:** https://github.com/Anurag9Dhiman/News-Website
**Pipeline status (public):** https://wire-3ggq.onrender.com/status

## What I built

A tech-news site whose unit is the **story, not the article**. 29 sources poll every 5 minutes;
overlapping coverage merges into one card per event, summarized across sources, every claim
linked back to the outlet that reported it.

Each story page shows **how it developed** — who reported first, who added what — and where
outlets conflict it says so rather than averaging. On a live Nvidia story, CNBC reported a filing
"removed worst-case outcomes" while the NYT reported it "detailed new and daunting risks".

## Measured, not asserted

**Clustering:** 74 candidate pairs from a real run, hand-labelled, both thresholds swept.
Precision 1.000, recall 0.775, F1 0.873. Precision is weighted above recall deliberately: a wrong
merge is a visible editorial error, a missed merge is only a duplicate card.

**Groundedness:** citations are enforced in code (bullets whose sources don't resolve are
dropped). But a citation existing ≠ the source supporting the claim, so a second model — from a
*different provider* than the generator, avoiding self-preference bias — re-reads each claim
against only its cited sources: **59/62 fully supported, 0 unsupported**. The judge is itself
tested against claims with known verdicts (invented numbers, misattributed speakers); 7/7.

## Key trade-offs

**X, with every free path dead.** I probed nine before designing: nitter 410, xcancel 451,
mirrors bot-walled, syndication throttled. So Wire extracts X posts reporters already embed in
their copy — already in the RSS we fetch — and hydrates them via public oEmbed. No credentials,
and editorially better than a handle firehose.

**Scheduling lives outside the host.** Vercel's free cron runs daily and cannot meet the
15-minute rule. Three independent triggers hit one idempotent endpoint; `/status` is public so
freshness is checkable, not claimed.

**Latency drove model choice.** `gemini-flash-latest` takes 47–62s per summary and would eat a
whole tick; Groq's `gpt-oss-20b` does it in 1.1s. Benchmarked, not assumed.

**Reddit is off on purpose** — it 403s non-browser clients, and reading it would mean spoofing a
browser to defeat deliberate bot protection.

## How I used AI

Claude Code wrote most of the implementation; I directed the engineering: probe before
designing, measure before tuning, disable with a documented reason rather than delete. The
decisive moments were where measurement contradicted the obvious choice.

## What broke, what's rough

**Centroid drift** merged three distinct Nvidia stories into one 16-article blob (A~B and B~C
passed, A~C never would). Fixed with average linkage: max cluster 16→3, multi-source stories up.

**My eval harness had its own bug** — it swept similarity only to 0.80, below where the
embedder's boundary sits, and printed a placeholder when nothing met the precision floor.

**A fresh deploy was impossible.** The build pre-renders the homepage, which queried a table that
didn't exist yet — so the build died and there was no running app from which to migrate. Found by
rehearsing the deploy, not by reasoning about it.

Still rough: free-tier rate limits are the binding constraint (Groq 8k TPM), so a cold start takes
several ticks to fully summarize; GDELT is disabled (429s and empty 200s); topic classification
occasionally slips; recall is 0.775, so some genuine merges are missed.

**Known limitation at submission time:** Gemini's free embedding quota ran out mid-backfill, so
of ~420 ingested articles only a subset are clustered and summarized so far. Ingestion, dedup and
the cron are all running; the rest clusters as quota recovers. The system falls back to a
no-quota lexical embedder (`EMBEDDER=lexical`) if needed, at measurably lower clustering quality.

**Free-tier hosting caveat:** Render's free instance sleeps after 15 minutes idle. The 5-minute
ingestion cron also keeps it awake, so this should not be visible — but a first request after an
outage may take ~50s.
