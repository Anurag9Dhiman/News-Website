/**
 * 64-bit SimHash over word shingles.
 *
 * Layer 2 of dedup: catches wire-service syndication, where a dozen outlets
 * publish near-identical AP/Reuters copy under different URLs. Benchmarks
 * (RETSim; the 2025 paywalled-news near-dup study) consistently find
 * SimHash/MinHash strongest on exactly this near-identical case and weakest on
 * paraphrase — which is why layer 3 is embeddings rather than a bigger hash.
 */

const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const MASK64 = (1n << 64n) - 1n;

function fnv1a64(s: string): bigint {
  let h = FNV_OFFSET;
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i));
    h = (h * FNV_PRIME) & MASK64;
  }
  return h;
}

const STOP = new Set(
  ("a an the and or but if of to in on at by for with from as is are was were be been it its this that " +
   "will would can could has have had not no new says said after over into about more than").split(" ")
);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

export function simhash(text: string): bigint {
  const tokens = tokenize(text);
  if (tokens.length === 0) return 0n;

  // Bigram shingles preserve word order, which unigrams throw away.
  const shingles = tokens.length > 1
    ? tokens.slice(0, -1).map((t, i) => `${t} ${tokens[i + 1]}`)
    : tokens;

  const weights = new Map<string, number>();
  for (const s of shingles) weights.set(s, (weights.get(s) ?? 0) + 1);

  const v = new Array<number>(64).fill(0);
  for (const [shingle, w] of weights) {
    const h = fnv1a64(shingle);
    for (let bit = 0; bit < 64; bit++) {
      v[bit] += ((h >> BigInt(bit)) & 1n) === 1n ? w : -w;
    }
  }

  let out = 0n;
  for (let bit = 0; bit < 64; bit++) if (v[bit] > 0) out |= 1n << BigInt(bit);
  return out;
}

export function hammingDistance(a: bigint, b: bigint): number {
  let x = a ^ b;
  let count = 0;
  while (x) {
    x &= x - 1n;
    count++;
  }
  return count;
}

/** Postgres bigint is signed; SimHash is unsigned. Convert at the boundary. */
export const toSigned64 = (v: bigint) => BigInt.asIntN(64, v);
export const fromSigned64 = (v: bigint | string) => BigInt.asUintN(64, BigInt(v));
