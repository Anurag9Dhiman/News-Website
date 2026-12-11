const UA = "WireNewsBot/1.0 (news aggregator; respects robots.txt)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const tries: [string, string][] = [
  ["bare",        "artificial intelligence"],
  ["lang-english","artificial intelligence sourcelang:english"],
  ["domain-us",   "artificial intelligence sourcecountry:US"],
];
for (const [name, q] of tries) {
  await sleep(7000);
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(q)}&mode=ArtList&maxrecords=50&timespan=1h&format=json&sort=datedesc`;
  const t0 = Date.now();
  try {
    const res = await fetch(url, { headers: { "user-agent": UA } });
    const body = await res.text();
    const n = body.trim().startsWith("{") ? (JSON.parse(body).articles ?? []).length : -1;
    console.log(`${name.padEnd(13)} HTTP ${res.status} ${String(Date.now()-t0).padStart(6)}ms bytes=${String(body.length).padStart(7)} articles=${n} ${n <= 0 ? body.slice(0,80).replace(/\s+/g," ") : (JSON.parse(body).articles[0].title ?? "").slice(0,60)}`);
  } catch (e) { console.log(`${name.padEnd(13)} ERR ${(e as Error).message.slice(0,50)}`); }
}
