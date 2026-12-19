const UA =
  "WireNewsBot/1.0 (+https://wire-news.vercel.app/about; news aggregator; respects robots.txt)";

export interface FetchOpts {
  timeoutMs?: number;
  headers?: Record<string, string>;
  retries?: number;
  redirect?: RequestRedirect;
}

/**
 * One polite fetch: identified UA, bounded timeout, jittered backoff on
 * transient failures only. We never hammer a source that answered 4xx.
 */
export async function politeFetch(url: string, opts: FetchOpts = {}): Promise<Response> {
  const { timeoutMs = 12_000, headers = {}, retries = 2 } = opts;
  let lastErr: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        headers: { "user-agent": UA, accept: "*/*", ...headers },
        signal: ctrl.signal,
        redirect: opts.redirect ?? "follow",
      });
      clearTimeout(timer);

      // Retry only what can plausibly succeed next time.
      if (res.status >= 500 || res.status === 429) {
        if (attempt === retries) return res;
        await sleep(backoff(attempt));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt === retries) throw err;
      await sleep(backoff(attempt));
    }
  }
  throw lastErr;
}

const backoff = (attempt: number) => 400 * 2 ** attempt + Math.random() * 300;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Bound a whole stage so one slow source cannot eat the tick's budget. */
export async function withBudget<T>(
  label: string,
  ms: number,
  work: Promise<T>,
): Promise<T> {
  let timer: NodeJS.Timeout;
  const guard = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} exceeded ${ms}ms budget`)), ms);
  });
  try {
    return await Promise.race([work, guard]);
  } finally {
    clearTimeout(timer!);
  }
}
