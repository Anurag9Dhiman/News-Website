import type { Metadata } from "next";
import "./globals.css";
import Analytics from "@/components/Analytics";
import WebVitals from "@/components/WebVitals";
import { ENABLED_SOURCE_COUNT } from "@/lib/sources";

export const metadata: Metadata = {
  title: "Wire — technology news, merged across sources",
  description:
    "One card per story, not per article. Overlapping coverage is deduplicated and summarized, with every claim linked back to the outlets that reported it.",
  openGraph: {
    title: "Wire",
    description: "Technology news, merged across sources.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="rule mt-16">
          <div className="mono mx-auto max-w-5xl px-5 py-8 text-[color:var(--color-ink-faint)]">
            <p>
              Wire merges coverage from {ENABLED_SOURCE_COUNT} sources. Summaries are generated and every
              claim links back to the outlet that reported it — follow the sources.
            </p>
            <p className="mt-2">
              <a href="/status" className="underline underline-offset-2">Pipeline status</a>
              {" · "}
              <a href="/about" className="underline underline-offset-2">How this works</a>
            </p>
          </div>
        </footer>
        <Analytics />
        <WebVitals />
      </body>
    </html>
  );
}
