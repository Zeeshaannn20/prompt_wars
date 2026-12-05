/**
 * Provider chain for structured JSON generation. Server-only: reads API keys
 * from environment variables and never returns them.
 *
 * Order: Gemini Flash-Lite -> Gemini Flash -> Groq (if configured). Each call
 * has a timeout; every response is validated against a Zod schema. If every
 * provider fails, callers fall back to the labelled rule-based tutor.
 */
import { z } from "zod";
import { SYSTEM_PROMPT } from "./prompts";

export interface Provider {
  name: string;
  /** Returns the raw JSON text the model produced. */
  complete(system: string, user: string, schema: object): Promise<string>;
}

const TIMEOUT_MS = 6000;

export function geminiProvider(model: string, apiKey: string, fetchImpl: typeof fetch = fetch): Provider {
  return {
    name: model,
    async complete(system, user, schema) {
      const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.3,
            maxOutputTokens: 400,
          },
        }),
      });
      if (!res.ok) throw new Error(`${model} HTTP ${res.status}`);
      const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      if (!text) throw new Error(`${model} returned no text`);
      return text;
    },
  };
}

export function groqProvider(apiKey: string, fetchImpl: typeof fetch = fetch): Provider {
  const model = "llama-3.3-70b-versatile";
  return {
    name: `groq/${model}`,
    async complete(system, user) {
      const res = await fetchImpl("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 400,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      });
      if (!res.ok) throw new Error(`groq HTTP ${res.status}`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = data.choices?.[0]?.message?.content ?? "";
      if (!text) throw new Error("groq returned no text");
      return text;
    },
  };
}

/**
 * Providers available from the environment, in fallback order:
 * the main Gemini key (Flash-Lite, then Flash), then each backup key in
 * GEMINI_BACKUP_KEYS the same way, then Groq. Provider names never contain keys.
 */
export function providersFromEnv(env: NodeJS.ProcessEnv = process.env): Provider[] {
  const primary = env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const secondary = env.GEMINI_FALLBACK_MODEL || "gemini-flash-latest";
  const keys = [env.GEMINI_API_KEY, ...(env.GEMINI_BACKUP_KEYS ?? "").split(",")]
    .map((k) => k?.trim())
    .filter((k): k is string => Boolean(k));
  const unique = [...new Set(keys)];

  const list: Provider[] = [];
  unique.forEach((key, i) => {
    const tag = i === 0 ? "" : ` (backup ${i})`;
    for (const model of [primary, secondary]) {
      const p = geminiProvider(model, key);
      list.push({ ...p, name: `${model}${tag}` });
    }
  });
  if (env.GROQ_API_KEY) list.push(groqProvider(env.GROQ_API_KEY));
  return list;
}

/** Stop trying further providers once a single generation has taken this long. */
export const BUDGET_MS = 9000;

export interface Generated<T> {
  data: T;
  provider: string;
}

/**
 * Ask each provider in turn until one returns JSON that passes the schema.
 * Returns null when all fail (timeouts, HTTP errors, quota, invalid JSON).
 */
export async function generateJSON<T>(
  providers: Provider[],
  user: string,
  responseSchema: object,
  validate: z.ZodType<T>,
  log: (msg: string) => void = () => {},
  budgetMs: number = BUDGET_MS,
): Promise<Generated<T> | null> {
  const started = Date.now();
  for (const p of providers) {
    if (Date.now() - started > budgetMs) {
      log(`time budget of ${budgetMs}ms used up; falling back`);
      break;
    }
    try {
      const raw = await p.complete(SYSTEM_PROMPT, user, responseSchema);
      const parsed = validate.safeParse(JSON.parse(raw));
      if (parsed.success) return { data: parsed.data, provider: p.name };
      log(`${p.name}: response failed schema validation`);
    } catch (e) {
      log(`${p.name}: ${(e as Error).message}`);
    }
  }
  return null;
}

export const ExtractSchema = z.object({
  initialLow: z.number().int().nullable(),
  initialHigh: z.number().int().nullable(),
  mids: z.array(z.number().int()).max(20),
  lowUpdates: z.array(z.number().int()).max(20),
  highUpdates: z.array(z.number().int()).max(20),
  finalIndex: z.number().int().nullable(),
  inspected: z.number().int().nullable(),
  linearScan: z.boolean(),
});
export type ExtractResult = z.infer<typeof ExtractSchema>;

export const WriteSchema = z.object({ message: z.string().trim().min(1).max(600) });
