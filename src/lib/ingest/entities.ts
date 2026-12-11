/**
 * Cheap named-entity extraction.
 *
 * Purpose is narrow: a *merge guard* for clustering. Two stories can be
 * textually near-identical ("X raises $500m at a $10b valuation") and still be
 * different events. Requiring entity overlap before merging stops the single
 * most embarrassing failure mode of a news aggregator.
 *
 * A model would do this better, but this runs on every article for free and
 * only needs to be right about proper nouns.
 */

const KNOWN = [
  "OpenAI", "Anthropic", "Google", "DeepMind", "Meta", "Microsoft", "Apple",
  "Amazon", "AWS", "Nvidia", "AMD", "Intel", "TSMC", "Samsung", "Tesla",
  "SpaceX", "xAI", "Mistral", "Cohere", "Hugging Face", "Databricks",
  "Salesforce", "Oracle", "IBM", "Qualcomm", "Broadcom", "ARM", "Netflix",
  "Uber", "Airbnb", "Stripe", "Coinbase", "Figma", "Canva", "Shopify",
  "TikTok", "ByteDance", "Alibaba", "Tencent", "Baidu", "DeepSeek", "Qwen",
  "Reddit", "Discord", "Spotify", "Snap", "Pinterest", "LinkedIn", "GitHub",
  "Claude", "ChatGPT", "Gemini", "Llama", "Copilot", "Sora", "Midjourney",
  "EU", "FTC", "SEC", "DOJ", "FCC", "Congress", "Senate", "Parliament",
  "China", "India", "Taiwan", "Ukraine", "Russia", "Japan", "Korea",
];
const KNOWN_LC = new Map(KNOWN.map((k) => [k.toLowerCase(), k]));

const LEADING_STOP = new Set(
  ("the a an this that these those and or but if when while after before new " +
   "why how what who where report exclusive opinion analysis review update").split(" ")
);

export function extractEntities(...parts: (string | undefined | null)[]): string[] {
  const text = parts.filter(Boolean).join(" . ");
  if (!text) return [];

  const found = new Set<string>();

  for (const [lc, canonical] of KNOWN_LC) {
    const re = new RegExp(`\\b${lc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(text)) found.add(canonical);
  }

  // Capitalised runs: "Sam Altman", "European Commission".
  for (const m of text.matchAll(/\b([A-Z][\w'’&.-]*(?:\s+[A-Z][\w'’&.-]*){0,3})\b/g)) {
    const phrase = m[1].trim();
    const first = phrase.split(/\s+/)[0].toLowerCase();
    if (LEADING_STOP.has(first)) continue;
    if (phrase.length < 3 || phrase.length > 48) continue;
    if (/^[A-Z]+$/.test(phrase) && phrase.length <= 2) continue;
    found.add(KNOWN_LC.get(phrase.toLowerCase()) ?? phrase);
  }

  // Money and scale figures distinguish otherwise identical funding stories.
  for (const m of text.matchAll(/\$\s?\d[\d.,]*\s?(?:billion|bn|million|m|trillion|tn)\b/gi)) {
    found.add(m[0].replace(/\s+/g, "").toLowerCase());
  }

  return [...found].slice(0, 24);
}

/** Jaccard overlap, used as the clustering merge guard. */
export function entityOverlap(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const A = new Set(a.map((s) => s.toLowerCase()));
  const B = new Set(b.map((s) => s.toLowerCase()));
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / Math.min(A.size, B.size);
}
