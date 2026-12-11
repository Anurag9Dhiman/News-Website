# Clustering eval

`pairs.labelled.json` — 74 candidate article pairs drawn from one real
ingestion run (2026-12-11, 454 articles from 28 live sources), each labelled
by hand as same-story or different-story.

**How the pairs were chosen.** Every pair above cosine 0.18 from the live
corpus, ranked by similarity, top 120 kept, deduplicated to 74 distinct pairs.
This deliberately over-samples hard cases: pairs the system already finds
plausible. Easy negatives (two unrelated articles with nothing in common) are
excluded, so the absolute numbers are pessimistic relative to production
traffic, where most pairs are trivially unrelated.

**Labelling rule.** Same *underlying news event*, not same topic. The corpus
contains four separate Nvidia/Huang events on the same day — the House
Intelligence Committee testimony, the chip-smuggling ownership plan, the $1
salary and forfeited compensation, and market commentary. These are labelled
as four distinct stories, which is the hardest discrimination in the set and
exactly the one a topic-similarity model gets wrong.

Direct analysis of a specific announcement counts as the same story; broad
op-eds that merely reference the event do not.

Run `npm run eval:clustering` to reproduce the numbers.
