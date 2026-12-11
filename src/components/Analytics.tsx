"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * First-party, cookieless analytics.
 *
 * No third-party script, no cookie banner: the session id lives in
 * sessionStorage and the visitor id is a random id rotated daily, so nothing
 * follows a reader across days or sites. The server never needs to store an
 * IP to count a person.
 *
 * Dwell time follows Chrome's current guidance for full-session telemetry:
 * flush on `visibilitychange` via `fetchLater()` where available, falling
 * back to `sendBeacon`. Deliberately no keep-alive ping loop — that inflates
 * average session duration with "zombie sessions" rather than measuring
 * anything real.
 */

const DAY = 86_400_000;

function visitorId(): string {
  try {
    const raw = localStorage.getItem("w_vid");
    if (raw) {
      const { id, day } = JSON.parse(raw) as { id: string; day: number };
      if (Date.now() - day < DAY) return id;
    }
    const id = crypto.randomUUID();
    localStorage.setItem("w_vid", JSON.stringify({ id, day: Date.now() }));
    return id;
  } catch {
    return "anon";
  }
}

function sessionId(): string {
  try {
    const existing = sessionStorage.getItem("w_sid");
    if (existing) return existing;
    const id = crypto.randomUUID();
    sessionStorage.setItem("w_sid", id);
    return id;
  } catch {
    return "anon";
  }
}

interface EventPayload {
  name: string;
  path: string;
  storyId?: string | null;
  target?: string | null;
  value?: number | null;
}

function send(payload: EventPayload, opts: { flush?: boolean } = {}) {
  const body = JSON.stringify({
    ...payload,
    visitorId: visitorId(),
    sessionId: sessionId(),
    referrer: document.referrer || null,
    screenW: window.innerWidth,
  });

  // On page-hide, the request must outlive the document.
  if (opts.flush) {
    const fetchLater = (window as unknown as { fetchLater?: (url: string, init?: RequestInit) => void }).fetchLater;
    if (typeof fetchLater === "function") {
      try {
        fetchLater("/api/collect", { method: "POST", body, headers: { "content-type": "application/json" } });
        return;
      } catch { /* fall through to sendBeacon */ }
    }
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/collect", new Blob([body], { type: "application/json" }));
      return;
    }
  }

  fetch("/api/collect", {
    method: "POST",
    body,
    headers: { "content-type": "application/json" },
    keepalive: true,
  }).catch(() => { /* analytics must never break the page */ });
}

export default function Analytics() {
  const pathname = usePathname();
  // Initialised to 0, not Date.now(): calling an impure function in useRef
  // runs it on every render and is non-deterministic under concurrent
  // rendering. The real value is set when the effect runs.
  const visibleMs = useRef(0);
  const lastResume = useRef(0);
  const maxScroll = useRef(0);
  const flushed = useRef(false);

  useEffect(() => {
    const storyId =
      document.querySelector<HTMLElement>("[data-page-story-id]")?.dataset.pageStoryId ?? null;

    visibleMs.current = 0;
    lastResume.current = Date.now();
    maxScroll.current = 0;
    flushed.current = false;

    send({ name: "pageview", path: pathname, storyId });

    const onScroll = () => {
      const h = document.documentElement;
      const denom = h.scrollHeight - h.clientHeight;
      const pct = denom <= 0 ? 100 : Math.round(((h.scrollTop + h.clientHeight) / h.scrollHeight) * 100);
      if (pct > maxScroll.current) maxScroll.current = Math.min(100, pct);
    };

    // Outbound clicks are the measure that matters most here: a news
    // aggregator that never sends traffic back to its sources is a problem,
    // so we track it as a first-class metric rather than an afterthought.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";

      if (link.dataset.outbound === "true" || /^https?:\/\//.test(href)) {
        try {
          const host = new URL(href, location.href).hostname;
          if (host !== location.hostname) {
            send({
              name: "source_click",
              path: pathname,
              storyId,
              target: link.dataset.publisher ?? host,
              value: null,
            }, { flush: true });
          }
        } catch { /* malformed href */ }
        return;
      }

      if (link.dataset.storyId) {
        send({ name: "story_open", path: pathname, storyId: link.dataset.storyId, target: href });
      }
    };

    const flush = () => {
      if (flushed.current) return;
      flushed.current = true;
      if (document.visibilityState !== "hidden") visibleMs.current += Date.now() - lastResume.current;
      const dwell = Math.min(visibleMs.current, 30 * 60_000);
      if (dwell > 800) send({ name: "dwell", path: pathname, storyId, value: Math.round(dwell) }, { flush: true });
      if (maxScroll.current > 0) send({ name: "scroll", path: pathname, storyId, value: maxScroll.current }, { flush: true });
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        visibleMs.current += Date.now() - lastResume.current;
        flush();
      } else {
        lastResume.current = Date.now();
        flushed.current = false;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);

    return () => {
      flush();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [pathname]);

  return null;
}
