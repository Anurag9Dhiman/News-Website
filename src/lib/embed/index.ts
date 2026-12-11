import { tokenize } from "@/lib/ingest/simhash";

export const EMBED_DIM = 1024;

export interface Embedder {
  id: string;
  dim: number;
  embed(texts: string[]): Promise<number[][]>;
  /**
   * Similarity thresholds belong to the embedder, not the clusterer: the
   * cosine scale of a hashed lexical vector and of a trained model are not
   * the same quantity, and a single global constant silently mis-clusters
   * whenever the embedder changes. Measured on real traffic, not guessed —
   * see scripts/diag-similarity.mts and scripts/eval-clustering.mts.
   */
  thresholds: { minSimilarity: number; minEntityOverlap: number };
}

// ── Lexical fallback ──────────────────────────────────────────────────────
// A deterministic hashed bag-of-bigrams, L2-normalised. No model, no network,
// no key — so clustering always works, including in CI and on a cold box.
// It handles shared-vocabulary coverage well and paraphrase poorly, which is
// exactly why a real model takes over when one is configured.

const FNV_OFFSET = 2166136261;
function hash32(s: string): number {
  let h = FNV_OFFSET;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const lexicalEmbedder: Embedder = {
  id: "lexical-hash-v1",
  dim: EMBED_DIM,
  // Chosen by sweeping both thresholds against 74 hand-labelled pairs
  // (npm run eval:clustering), not by eye. At this operating point:
  // precision 0.93, recall 0.65, F1 0.77. Higher-F1 points exist at looser
  // similarity, but they cost precision, and the costs are asymmetric: a
  // wrong merge is a visible editorial error on the front page, a missed
  // merge is only a duplicate card.
  thresholds: { minSimilarity: 0.22, minEntityOverlap: 0.2 },
  async embed(texts) {
    return texts.map((text) => {
      const tokens = tokenize(text);
      const vec = new Float64Array(EMBED_DIM);
      if (!tokens.length) return Array.from(vec);

      const push = (term: string, weight: number) => {
        const h = hash32(term);
        const idx = h % EMBED_DIM;
        // Sign from a different bit range, so collisions cancel rather than pile up.
        const sign = (h >>> 16) & 1 ? 1 : -1;
        vec[idx] += sign * weight;
      };

      const seen = new Map<string, number>();
      for (const t of tokens) seen.set(t, (seen.get(t) ?? 0) + 1);
      for (const [term, tf] of seen) {
        // Sublinear tf, the standard damping for repeated terms.
        push(term, 1 + Math.log(tf));
      }
      for (let i = 0; i < tokens.length - 1; i++) {
        push(`${tokens[i]}~${tokens[i + 1]}`, 1.5); // order matters more than counts
      }

      let norm = 0;
      for (const v of vec) norm += v * v;
      norm = Math.sqrt(norm) || 1;
      return Array.from(vec, (v) => v / norm);
    });
  },
};

// ── Voyage ────────────────────────────────────────────────────────────────
// voyage-4-lite: 1024 dims, $0.02/M tokens, 200M tokens free per account.

async function voyageEmbed(texts: string[]): Promise<number[][]> {
  const key = process.env.VOYAGE_API_KEY;
  if (!key) throw new Error("VOYAGE_API_KEY not set");

  const out: number[][] = [];
  const BATCH = 96;

  for (let i = 0; i < texts.length; i += BATCH) {
    const batch = texts.slice(i, i + BATCH).map((t) => t.slice(0, 4000) || " ");
    const res = await fetch("https://api.voyageai.com/v1/embeddings", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: "voyage-4-lite",
        input: batch,
        input_type: "document",
        output_dimension: EMBED_DIM,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`voyage HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);

    const json = (await res.json()) as { data: { index: number; embedding: number[] }[] };
    out.push(...json.data.sort((a, b) => a.index - b.index).map((d) => d.embedding));
  }
  return out;
}

export const voyageEmbedder: Embedder = {
  id: "voyage-4-lite",
  dim: EMBED_DIM,
  // A trained model separates the bands much more cleanly, so similarity can
  // carry more of the decision and the entity guard less.
  thresholds: { minSimilarity: 0.62, minEntityOverlap: 0.2 },
  embed: voyageEmbed,
};

// ── Gemini ────────────────────────────────────────────────────────────────
// gemini-embedding-001 at 1024 dims (Matryoshka truncation), taskType
// CLUSTERING — which is literally the job here, and is a different objective
// from the retrieval-tuned default.

const GEMINI_EMBED_MODEL = process.env.GEMINI_EMBED_MODEL ?? "gemini-embedding-001";

/**
 * Batch size is 5 by measurement, not by preference.
 *
 * The free tier enforces a recovering per-minute quota: batches of 20 and
 * even single requests in quick succession return 429, batches of 5 with
 * pacing succeed. The 429 body carries a `retryDelay`, so we obey the
 * server's own hint instead of inventing a backoff curve.
 */
const GEMINI_EMBED_BATCH = Number(process.env.GEMINI_EMBED_BATCH ?? 5);
const GEMINI_EMBED_PACE_MS = Number(process.env.GEMINI_EMBED_PACE_MS ?? 900);

export class EmbedRateLimited extends Error {
  constructor(public readonly retryAfterMs: number) {
    super(`embedding provider rate-limited; retry in ${Math.round(retryAfterMs / 1000)}s`);
    this.name = "EmbedRateLimited";
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Google returns `retryDelay: "27s"` inside error.details. */
function parseRetryDelay(body: string): number | null {
  try {
    const j = JSON.parse(body);
    for (const d of j?.error?.details ?? []) {
      const m = String(d.retryDelay ?? "").match(/^(\d+(?:\.\d+)?)s$/);
      if (m) return Math.ceil(parseFloat(m[1]) * 1000);
    }
  } catch { /* not JSON */ }
  return null;
}

async function geminiEmbed(texts: string[]): Promise<number[][]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  const out: number[][] = [];

  for (let i = 0; i < texts.length; i += GEMINI_EMBED_BATCH) {
    const batch = texts.slice(i, i + GEMINI_EMBED_BATCH);
    let attempt = 0;

    for (;;) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_EMBED_MODEL}:batchEmbedContents?key=${key}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            requests: batch.map((t) => ({
              model: `models/${GEMINI_EMBED_MODEL}`,
              content: { parts: [{ text: t.slice(0, 8000) || " " }] },
              taskType: "CLUSTERING",
              outputDimensionality: EMBED_DIM,
            })),
          }),
          signal: AbortSignal.timeout(45_000),
        },
      );

      if (res.status === 429) {
        const body = await res.text();
        const wait = parseRetryDelay(body) ?? 20_000;
        // Two waits is already most of a tick; hand the rest to the next one
        // rather than blocking. The pipeline is resumable by design.
        if (++attempt > 2) throw new EmbedRateLimited(wait);
        await sleep(Math.min(wait, 30_000));
        continue;
      }

      if (!res.ok) throw new Error(`gemini embed HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);

      const json = (await res.json()) as { embeddings: { values: number[] }[] };
      // Truncated Matryoshka vectors are no longer unit length; cosine needs
      // renormalising or every downstream threshold shifts.
      out.push(...json.embeddings.map((e) => normalize(e.values)));
      break;
    }

    if (i + GEMINI_EMBED_BATCH < texts.length) await sleep(GEMINI_EMBED_PACE_MS);
  }
  return out;
}

function normalize(v: number[]): number[] {
  let n = 0;
  for (const x of v) n += x * x;
  n = Math.sqrt(n) || 1;
  return v.map((x) => x / n);
}

export const geminiEmbedder: Embedder = {
  id: "gemini-embedding-001",
  dim: EMBED_DIM,
  // Swept against the same 74 hand-labelled pairs as the lexical embedder
  // (npm run eval:embedders): precision 1.000, recall 0.775, F1 0.873,
  // versus 0.929 / 0.650 / 0.765 for the lexical hash.
  //
  // The entity guard is near-free here: at sim 0.93, thresholds of 0.00,
  // 0.10 and 0.15 score identically, so it is kept as insurance against the
  // "same template, different company" case these pairs may not cover —
  // it simply stops carrying the decision the way it did for the hash.
  //
  // 0.93 sits just before a cliff: 0.94 holds precision but drops recall
  // 0.775 -> 0.525. The cliff costs recall, not precision, which is the
  // right way round for a news front page.
  thresholds: { minSimilarity: 0.93, minEntityOverlap: 0.15 },
  embed: geminiEmbed,
};

/**
 * One embedder per process, chosen by what is configured.
 * Falling back is loud in the logs but never fatal: a missing key degrades
 * clustering quality, it does not stop the pipeline.
 */
export function getEmbedder(): Embedder {
  if (process.env.EMBEDDER === "lexical") return lexicalEmbedder;
  if (process.env.GEMINI_API_KEY) return geminiEmbedder;
  if (process.env.VOYAGE_API_KEY) return voyageEmbedder;
  return lexicalEmbedder;
}

export function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
