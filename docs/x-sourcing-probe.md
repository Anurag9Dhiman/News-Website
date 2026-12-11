# X / Twitter sourcing probe — 2026-12-11

Empirical test of every free path to X content, run before committing to an architecture.
Plain `curl`, browser UA, redirects followed.

| Endpoint | Result | Verdict |
|---|---|---|
| `syndication.twitter.com/srv/timeline-profile/screen-name/{h}` | `429 Rate limit exceeded` on every handle tried (Reuters, BBCBreaking, verge) | **Alive but hard-throttled.** Endpoint still exists; IP-level limit. Datacenter IPs (i.e. Vercel) are throttled hardest. Usable only as opportunistic backfill with backoff — never as the primary path. |
| `cdn.syndication.twimg.com/timeline/profile?screen_name=` | `200` with **0 bytes** | Deprecated, returns empty. Dead. |
| `nitter.net/{h}/rss` | `410 Gone` | Dead (project archived after the Aug 2026 C&D). |
| `xcancel.com/{h}/rss` | `451 Unavailable For Legal Reasons` | Dead. |
| `nitter.tiekoetter.com` | `302` → Anubis bot-check interstitial | Blocked to automation. |
| `nitter.privacyredirect.com` | `403` Cloudflare | Blocked. |
| `nitter.space` | `403` Cloudflare | Blocked. |
| `nitter.poast.org` | NXDOMAIN | Gone. |
| `rsshub.app/twitter/user/{h}` | `302` → Cloudflare | Public instance non-functional; self-host would still need credentials. |

## Conclusion

There is no free, unauthenticated, reliable path to X content as of Dec 2026. Any design that
assumes one will show zero X content during evaluation. Three consequences for our build:

1. **Primary path is a cheap third-party read API** (twitterapi.io, ~$0.15/1k posts — ~25–33x
   cheaper than the official X API). The brief explicitly permits this.
2. **The adapter chain is the real engineering answer** — several ranked sources behind one
   interface, with per-adapter health tracked and shown on the admin dashboard, so the system
   degrades visibly instead of silently.
3. **A credential-free fallback that always works:** extract X posts that news articles
   themselves embed or quote (`twitter.com|x.com/{user}/status/{id}` in article HTML), and
   render them with attribution and a link to the original. Zero credentials, zero rate limits,
   and it still satisfies "pull from X" when every direct path is blocked.
