const G = process.env.GEMINI_API_KEY!;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
async function tryBatch(n: number) {
  const t0 = Date.now();
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents?key=${G}`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ requests: Array.from({length:n},(_,i)=>({
      model: "models/gemini-embedding-001",
      content: { parts: [{ text: `test article number ${i} about semiconductors and policy` }] },
      taskType: "CLUSTERING", outputDimensionality: 1024 })) }),
  });
  const txt = await r.text();
  let detail = "";
  if (r.status === 429) {
    try { const j = JSON.parse(txt); detail = (j.error?.details ?? []).map((d:any)=>d.quotaId ?? d.retryDelay ?? "").filter(Boolean).join(" ") || j.error?.message?.slice(0,100); } catch {}
  }
  return `batch=${String(n).padStart(3)} HTTP ${r.status} ${String(Date.now()-t0).padStart(5)}ms ${detail}`;
}
for (const n of [1, 5, 20]) { console.log(await tryBatch(n)); await sleep(4000); }
