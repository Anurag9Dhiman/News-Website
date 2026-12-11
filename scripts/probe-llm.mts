const G = process.env.GEMINI_API_KEY!;
const Q = process.env.GROQ_API_KEY!;

const PROMPT = `Three outlets cover one story.
<source index="0" outlet="Financial Times">Nvidia proposes renting its chips to foreign customers to limit smuggling. Jensen Huang told Congress the company would retain ownership of systems supplied to regulated markets.</source>
<source index="1" outlet="The Information">Nvidia Proposes Major Business Model Change to Keep Lid on Chip Smuggling. The shift would mean Nvidia leases rather than sells in some markets.</source>
<source index="2" outlet="Engadget">Jensen Huang tells lawmakers what NVIDIA plans to do about chips being diverted to China.</source>
Write a merged account. Cite source indices on every bullet.`;

const SCHEMA_G = {
  type: "OBJECT",
  properties: {
    headline: { type: "STRING" }, tldr: { type: "STRING" },
    bullets: { type: "ARRAY", items: { type: "OBJECT",
      properties: { text: { type: "STRING" }, source_ids: { type: "ARRAY", items: { type: "INTEGER" } } },
      required: ["text", "source_ids"] } },
  },
  required: ["headline", "tldr", "bullets"],
};

async function gemini(model: string, thinking: number | null) {
  const t0 = Date.now();
  const gc: any = { responseMimeType: "application/json", responseSchema: SCHEMA_G, maxOutputTokens: 1200 };
  if (thinking !== null) gc.thinkingConfig = { thinkingBudget: thinking };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${G}`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: PROMPT }] }], generationConfig: gc }),
  });
  const j = await r.json() as any;
  const txt = j.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const ok = (() => { try { return !!JSON.parse(txt).headline; } catch { return false; } })();
  return { ms: Date.now() - t0, status: r.status, ok, usage: j.usageMetadata?.totalTokenCount ?? 0,
           sample: ok ? JSON.parse(txt).headline : JSON.stringify(j).slice(0, 90) };
}

async function groq(model: string) {
  const t0 = Date.now();
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST", headers: { authorization: `Bearer ${Q}`, "content-type": "application/json" },
    body: JSON.stringify({
      model, max_tokens: 1200, temperature: 0.2,
      messages: [{ role: "user", content: PROMPT }],
      response_format: { type: "json_schema", json_schema: { name: "story", strict: true, schema: {
        type: "object", additionalProperties: false,
        properties: { headline: { type: "string" }, tldr: { type: "string" },
          bullets: { type: "array", items: { type: "object", additionalProperties: false,
            properties: { text: { type: "string" }, source_ids: { type: "array", items: { type: "integer" } } },
            required: ["text", "source_ids"] } } },
        required: ["headline", "tldr", "bullets"] } } },
    }),
  });
  const j = await r.json() as any;
  const txt = j.choices?.[0]?.message?.content ?? "";
  const ok = (() => { try { return !!JSON.parse(txt).headline; } catch { return false; } })();
  return { ms: Date.now() - t0, status: r.status, ok, usage: j.usage?.total_tokens ?? 0,
           sample: ok ? JSON.parse(txt).headline : JSON.stringify(j).slice(0, 90) };
}

console.log("── gemini (2 runs each, 2nd is warm) ──");
for (const m of ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-3-flash-preview"]) {
  for (const thinking of [0, null]) {
    try {
      const a = await gemini(m, thinking);
      const b = await gemini(m, thinking);
      console.log(`${m.padEnd(24)} think=${String(thinking).padEnd(4)} ${String(a.status)} ${String(a.ms).padStart(6)}/${String(b.ms).padStart(6)}ms tok=${b.usage} ok=${b.ok} ${String(b.sample).slice(0, 56)}`);
    } catch (e) { console.log(`${m.padEnd(24)} think=${thinking} ERR ${(e as Error).message.slice(0, 40)}`); }
  }
}

console.log("\n── groq ──");
for (const m of ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"]) {
  try {
    const a = await groq(m); const b = await groq(m);
    console.log(`${m.padEnd(24)} ${String(a.status)} ${String(a.ms).padStart(6)}/${String(b.ms).padStart(6)}ms tok=${b.usage} ok=${b.ok} ${String(b.sample).slice(0, 56)}`);
  } catch (e) { console.log(`${m.padEnd(24)} ERR ${(e as Error).message.slice(0, 40)}`); }
}
