"use client";

import { useReportWebVitals } from "next/web-vitals";
import { usePathname } from "next/navigation";

/**
 * Real-user Core Web Vitals, sent to our own analytics.
 *
 * Next 16 removed the First Load JS column from `next build` because it was
 * misleading for Server Components, which makes field data the only honest
 * measure of what readers experience. We already run first-party analytics,
 * so the metrics go there rather than to a third party.
 *
 * Route *group* is recorded rather than the full path: per-URL vitals on a
 * news site with hundreds of story pages are too sparse to read, and
 * averaging everything into one global number hides which template regressed.
 */
export default function WebVitals() {
  const pathname = usePathname();

  useReportWebVitals((metric) => {
    if (!["LCP", "INP", "CLS", "TTFB", "FCP"].includes(metric.name)) return;

    // CLS is a unitless ratio; storing it as an integer would round it to 0.
    const value = metric.name === "CLS" ? Math.round(metric.value * 1000) : Math.round(metric.value);

    const body = JSON.stringify({
      name: "web_vital",
      path: routeGroup(pathname),
      target: metric.name,
      value,
      visitorId: read("w_vid"),
      sessionId: read("w_sid", true),
      screenW: window.innerWidth,
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/collect", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/collect", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true })
        .catch(() => {});
    }
  });

  return null;
}

function routeGroup(pathname: string): string {
  if (pathname === "/") return "/";
  if (pathname.startsWith("/story/")) return "/story/[slug]";
  if (pathname.startsWith("/topic/")) return "/topic/[slug]";
  return pathname;
}

function read(key: string, session = false): string {
  try {
    const store = session ? sessionStorage : localStorage;
    const raw = store.getItem(key);
    if (!raw) return "anon";
    return session ? raw : (JSON.parse(raw) as { id: string }).id;
  } catch {
    return "anon";
  }
}
