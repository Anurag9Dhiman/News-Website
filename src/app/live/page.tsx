import Masthead from "@/components/Masthead";
import { getLiveFeed } from "@/lib/queries";
import { clockTime, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Raw ingest, newest first. The "is this really running?" view. */
export default async function LivePage() {
  const items = await getLiveFeed(60);
  return (
    <>
      <Masthead />
      <main className="mx-auto max-w-3xl px-5 py-8">
        <h1 className="display text-2xl">Live ingest</h1>
        <p className="mono mt-1 text-[color:var(--color-ink-faint)]">
          every item as it arrives, before clustering — refresh to watch it move
        </p>
        <ul className="rule mt-5 divide-y divide-[color:var(--color-rule)] pt-2">
          {items.map((i, idx) => (
            <li key={`${i.url}-${idx}`} className="py-2.5">
              <div className="mono text-[color:var(--color-ink-faint)]">
                {clockTime(i.fetched_at)} · {i.publisher ?? "—"} · {timeAgo(i.fetched_at)}
                {i.kind === "post" && <span className="signal"> · X</span>}
              </div>
              <a href={i.slug ? `/story/${i.slug}` : i.url}
                 {...(i.slug ? {} : { target: "_blank", rel: "noopener noreferrer nofollow", "data-outbound": "true" })}
                 className="headline-link text-[0.95rem]">
                {i.title}
              </a>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
