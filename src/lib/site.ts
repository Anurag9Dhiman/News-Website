import { headers } from "next/headers";

/** Absolute origin, from config in production and from the request otherwise. */
export async function siteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export const SITE_NAME = "Wire";
export const SITE_DESCRIPTION =
  "Technology news with coverage merged across sources: one story per event, every claim linked back to the outlet that reported it.";
