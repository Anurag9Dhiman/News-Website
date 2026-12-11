# Wire — submission note

**Live site:** _(URL after deploy)_ · **Admin:** `/admin` _(access link in email)_ · **Status:** `/status`

## What I built

A technology news site where the unit is the **story, not the article**. 28 sources are polled
every 5 minutes; overlapping coverage is merged into one card per event, summarized across
sources, and every claim links back to the outlet that reported it.

Three things I'd point at:

**The story page, not the feed.** Each story carries a "how this developed" timeline — who
reported it first, who added what, in order — with a six-word note per outlet on what it
contributed. Where outlets report materially conflicting facts, the story is marked and each
position is shown beside the outlet holding it. On a live Nvidia story, CNBC reported the
delayed filing "removed worst-case outcomes" while the NYT reported it "detailed new and
daunting risks." Averaging those into one confident sentence would have been the easy,
dishonest option.

**Grounding is enforced in code, not requested in a prompt.** The model must return source
indices for every bullet; bullets whose citations don't resolve are dropped before render.
Across the last full run, 95/95 rendered bullets carried at least one resolvable source.

**The clustering decision is measured.** 74 candidate pairs from a real ingestion run,
hand-labelled, both thresholds swept. The set over-samples hard cases — including four distinct
Nvidia events from one day, which is precisely what a topic-similarity model merges wrongly.

| embedder | precision | recall | F1 |
|---|---|---|---|
| hashed lexical (no-key fallback) | 0.929 | 0.650 | 0.765 |
| gemini-embedding-001 | **1.000** | **0.775** | **0.873** |

Precision is weighted above recall deliberately: a wrong merge is a visible editorial error, a
missed merge is only a duplicate card.

## Key trade-offs

**Scheduling lives outside Vercel.** Hobby-plan cron runs once per day and cannot meet the
15-minute requirement at all. Three independent triggers (Supabase `pg_cron`, cron-job.org, a
GitHub Action) hit one idempotent endpoint, and `/status` is public so freshness is checkable
rather than asserted.

**X, with every free path dead.** I probed nine before designing anything (`docs/x-sourcing-probe.md`):
nitter 410, xcancel 451, mirrors bot-walled, syndication hard-throttled. So Wire extracts the X
posts reporters already embed in their copy — present in RSS we fetch anyway, costing no extra
requests — and hydrates them via public oEmbed. It needs no credentials, and it's editorially
better than a handle firehose: these are posts reporters judged newsworthy. A paid read API
slots in as a higher tier if funded.

**Latency drove model choice.** `gemini-flash-latest` takes 47–62s on a real summarization
prompt and would consume a whole tick alone; Groq's `gpt-oss-20b` does it in 1.1s. Benchmarked,
not assumed.

**Reddit is off on purpose.** It returns 403 to non-browser clients. Reading it would mean
spoofing a browser to defeat deliberate bot protection, which isn't a trade I'll make for a
salience signal. Google News was dropped because its opaque redirect URLs defeat "link back to
the original source."

## How I used AI tools

Claude Code wrote most of the implementation, and I directed the engineering decisions:
probe before designing, measure before tuning, and disable things with a documented reason
rather than deleting them. The parts that mattered most were the ones where measurement
contradicted the obvious choice — the model benchmark, the threshold sweep, and the linkage fix.

## What broke, and what's still rough

**Centroid drift merged three stories into one.** Matching against a story centroid alone chained
three distinct Nvidia stories into a 16-article blob, because A~B and B~C passed while A~C never
would. Fixed with average linkage plus a minimum-link floor: max cluster 16 → 3, and
multi-source stories went *up*.

**My eval harness had its own bug** — it swept similarity only to 0.80, below where Gemini's
boundary sits, and printed an uninitialised placeholder when nothing met the precision floor.
Measurement code needs the same scepticism as the code it measures.

**Failed summaries were never retried.** One transient rate limit meant a story stayed
unsummarized forever. The first fix was dead code: sorting retries last buried them behind ~390
pending stories.

Still rough:
- **Free-tier rate limits are the binding constraint.** Groq is 8000 TPM and Gemini's embedding
  quota is a tight per-minute window. The pipeline paces itself and drains backlog across ticks,
  so a cold start takes several ticks to fully summarize.
- **GDELT is disabled.** Keyless and global, but it alternated between 429s and empty 200s at
  10–16s latency from my network. The adapter is written and config-gated.
- **Topic classification still slips occasionally** (an obituary filed as Business & Funding).
- **Recall is 0.775, not higher.** Some genuine merges are missed, which shows up as two cards
  where there should be one. That's the deliberate side of the precision/recall trade.
- **No image handling to speak of**, and the X tier that needs a paid key is unexercised.
