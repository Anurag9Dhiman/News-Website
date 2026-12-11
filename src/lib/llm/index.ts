/**
 * Provider-agnostic structured generation.
 *
 * Two providers behind one interface, tried in order. Summarization is the
 * only part of the pipeline that depends on a third party being up, so it is
 * also the only part with a failover: if Gemini rate-limits or errors, Groq
 * serves the same request against the same schema rather than the story
 * silently staying unsummarized.
 *
 * Both free tiers are generous enough for this workload, so the real currency
 * here is latency and rate limits, not dollars — which is why every call
 * records its provider, tokens and duration.
 */

export interface JsonSchema {
  type: string;
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  required?: string[];
  enum?: string[];
  description?: string;
  additionalProperties?: boolean;
}

export interface GenerateOpts {
  system: string;
  prompt: string;
  schema: JsonSchema;
  schemaName: string;
  maxTokens?: number;
}

export interface GenerateResult<T> {
  data: T;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

interface GeminiResponse {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

interface GroqResponse {
  choices?: { message?: { content?: string } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

export interface LlmProvider {
  id: string;
  model: string;
  available(): boolean;
  generate<T>(opts: GenerateOpts): Promise<GenerateResult<T>>;
}

/** Gemini wants OpenAPI-style upper-case type names and rejects extras. */
function toGeminiSchema(s: JsonSchema): Record<string, unknown> {
  const out: Record<string, unknown> = { type: s.type.toUpperCase() };
  if (s.description) out.description = s.description;
  if (s.enum) out.enum = s.enum;
  if (s.properties) {
    out.properties = Object.fromEntries(
      Object.entries(s.properties).map(([k, v]) => [k, toGeminiSchema(v)]),
    );
  }
  if (s.items) out.items = toGeminiSchema(s.items);
  if (s.required) out.required = s.required;
  return out;
}

// Benchmarked on a real 3-source summarization prompt, warm (scripts/probe-llm.mts):
//   groq gpt-oss-20b        1.1s   schema ok   ← primary
//   gemini flash-lite       2.6s   schema ok   ← fallback
//   gemini 3-flash-preview  3.2s   schema ok
//   groq gpt-oss-120b       6.6s   schema ok
//   gemini flash-latest    47-62s  schema ok   ← the obvious pick, and unusable
//   qwen3.8-27b             0.4s   fails JSON
// A tick has ~55s total for every stage, so latency is the binding constraint
// here, not quality-per-token: flash-latest alone would eat the whole budget.
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-flash-lite-latest";

export const geminiProvider: LlmProvider = {
  id: "gemini",
  model: GEMINI_MODEL,
  available: () => !!process.env.GEMINI_API_KEY,

  async generate<T>(opts: GenerateOpts): Promise<GenerateResult<T>> {
    const t0 = Date.now();
    const key = process.env.GEMINI_API_KEY!;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: opts.system }] },
          contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: toGeminiSchema(opts.schema),
            maxOutputTokens: opts.maxTokens ?? 2000,
            temperature: 0.2,
            // No thinkingConfig: gemini-flash-lite-latest rejects it with a
            // 400, and is ~2.6s without it. Merging supplied text needs no
            // deliberation anyway.
          },
        }),
        signal: AbortSignal.timeout(Number(process.env.LLM_TIMEOUT_MS ?? 30_000)),
      },
    );

    if (!res.ok) throw new Error(`gemini HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const json = (await res.json()) as GeminiResponse;

    const finish = json.candidates?.[0]?.finishReason;
    if (finish && finish !== "STOP") throw new Error(`gemini finishReason=${finish}`);

    const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("gemini returned no content");

    return {
      data: JSON.parse(text) as T,
      provider: "gemini",
      model: GEMINI_MODEL,
      inputTokens: json.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: json.usageMetadata?.candidatesTokenCount ?? 0,
      latencyMs: Date.now() - t0,
    };
  },
};

const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";

export const groqProvider: LlmProvider = {
  id: "groq",
  model: GROQ_MODEL,
  available: () => !!process.env.GROQ_API_KEY,

  async generate<T>(opts: GenerateOpts): Promise<GenerateResult<T>> {
    const t0 = Date.now();

    // Groq's strict json_schema mode requires additionalProperties:false on
    // every object node and all keys listed in required.
    const strict = (s: JsonSchema): JsonSchema => {
      const copy: JsonSchema = { ...s };
      if (copy.type === "object" && copy.properties) {
        copy.additionalProperties = false;
        copy.properties = Object.fromEntries(
          Object.entries(copy.properties).map(([k, v]) => [k, strict(v)]),
        );
        copy.required = Object.keys(copy.properties);
      }
      if (copy.items) copy.items = strict(copy.items);
      return copy;
    };

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        max_tokens: opts.maxTokens ?? 2000,
        temperature: 0.2,
        messages: [
          { role: "system", content: opts.system },
          { role: "user", content: opts.prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: opts.schemaName, strict: true, schema: strict(opts.schema) },
        },
      }),
      signal: AbortSignal.timeout(Number(process.env.LLM_TIMEOUT_MS ?? 30_000)),
    });

    if (!res.ok) throw new Error(`groq HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const json = (await res.json()) as GroqResponse;

    const text = json.choices?.[0]?.message?.content;
    if (!text) throw new Error("groq returned no content");

    return {
      data: JSON.parse(text) as T,
      provider: "groq",
      model: GROQ_MODEL,
      inputTokens: json.usage?.prompt_tokens ?? 0,
      outputTokens: json.usage?.completion_tokens ?? 0,
      latencyMs: Date.now() - t0,
    };
  },
};

function chain(): LlmProvider[] {
  // Groq first on measured latency; Gemini is the failover when Groq
  // rate-limits, which on a free tier is the likeliest failure mode.
  const order = (process.env.LLM_PROVIDERS ?? "groq,gemini").split(",").map((s) => s.trim());
  const all: Record<string, LlmProvider> = { gemini: geminiProvider, groq: groqProvider };
  return order.map((id) => all[id]).filter((p): p is LlmProvider => !!p && p.available());
}

export function llmAvailable(): boolean {
  return chain().length > 0;
}

export async function generateJson<T>(opts: GenerateOpts): Promise<GenerateResult<T>> {
  const providers = chain();
  if (!providers.length) throw new Error("no LLM provider configured");

  const errors: string[] = [];

  // Two passes. Rate limits and 503s are both transient and both common on
  // free tiers, and they can land on every provider at once — a single pass
  // turns a two-second blip into a story that never gets summarized.
  for (let pass = 0; pass < 2; pass++) {
    for (const p of providers) {
      try {
        return await p.generate<T>(opts);
      } catch (err) {
        errors.push(`${p.id}: ${(err as Error).message.slice(0, 120)}`);
      }
    }
    if (pass === 0) await new Promise((r) => setTimeout(r, 1500));
  }

  throw new Error(`all providers failed — ${errors.join(" | ")}`);
}
