import { createHash } from "node:crypto";

/** Params that identify a campaign, not a document. */
const TRACKING = [
  /^utm_/i, /^ga_/i, /^mc_/i, /^pk_/i, /^hsa_/i, /^vero_/i,
  /^(fbclid|gclid|dclid|gbraid|wbraid|msclkid|igshid|twclid|yclid|ttclid)$/i,
  /^(ref|ref_src|ref_url|referrer|source|src|cmpid|campaign_id|sh|si)$/i,
  /^(ito|at_medium|at_campaign|at_custom\d|ncid|smid|partner|spm|sref)$/i,
  /^(__twitter_impression|guccounter|guce_referrer(_sig)?|_ga)$/i,
];

const AMP_PATH = /(^|\/)amp(\/|$)|\.amp$|\/amp\.html$/i;

/**
 * Reduce a URL to the identity of the document it points at.
 * Two URLs that differ only in campaign noise must produce the same string —
 * this alone removes the large majority of duplicates, before any model runs.
 */
export function canonicalizeUrl(input: string): string {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    return input.trim();
  }

  u.protocol = "https:";
  u.hash = "";
  u.hostname = u.hostname.toLowerCase().replace(/^www\./, "");

  // Google News and other interstitials wrap the real URL in a param.
  for (const key of ["url", "u", "q", "target"]) {
    const wrapped = u.searchParams.get(key);
    if (wrapped?.startsWith("http") && /news\.google|redirect|outbound/i.test(u.hostname)) {
      return canonicalizeUrl(wrapped);
    }
  }

  // Google AMP cache: cdn.ampproject.org/c/s/<real-host>/<path>
  if (u.hostname.endsWith("cdn.ampproject.org")) {
    const m = u.pathname.match(/^\/[cv]\/(?:s\/)?(.+)$/);
    if (m) return canonicalizeUrl(`https://${m[1]}`);
  }
  if (u.hostname.startsWith("amp.")) u.hostname = u.hostname.slice(4);
  if (AMP_PATH.test(u.pathname)) {
    u.pathname = u.pathname.replace(AMP_PATH, "/").replace(/\/{2,}/g, "/");
  }

  for (const key of [...u.searchParams.keys()]) {
    if (TRACKING.some((re) => re.test(key))) u.searchParams.delete(key);
  }
  u.searchParams.sort();

  if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, "");

  return u.toString().replace(/\?$/, "");
}

export const urlHash = (canonical: string) =>
  createHash("sha256").update(canonical).digest("hex");

/** Display name for a publisher, derived from the host. */
export function publisherFromUrl(input: string): string {
  try {
    const h = new URL(input).hostname.replace(/^www\./, "");
    return h.replace(/\.(com|org|net|co\.uk|io|ai|news|co)$/, "");
  } catch {
    return "unknown";
  }
}

/** X/Twitter post URLs embedded or quoted inside article HTML. */
const X_POST = /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{10,25})/gi;

export function extractXPostUrls(html: string): { handle: string; id: string; url: string }[] {
  const seen = new Map<string, { handle: string; id: string; url: string }>();
  for (const m of html.matchAll(X_POST)) {
    const [, handle, id] = m;
    if (handle.toLowerCase() === "i" || handle.toLowerCase() === "intent") continue;
    if (!seen.has(id)) seen.set(id, { handle, id, url: `https://x.com/${handle}/status/${id}` });
  }
  return [...seen.values()];
}
