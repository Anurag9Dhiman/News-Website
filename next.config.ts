import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents is off deliberately. A news front page is defined by its
  // freshness, so the whole route revalidates on a short ISR window (and on
  // demand after each pipeline tick) rather than being assembled from
  // separately-cached components. Simpler to reason about, and the thing a
  // reader checks first - the timestamp - is never served from a stale shell.
  cacheComponents: false,
  // (partialPrefetching requires cacheComponents, so it goes too.)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
