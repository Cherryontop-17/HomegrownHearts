/**
 * One call to the Gemini API, over plain fetch. No SDK: it is a single POST,
 * and an SDK would add weight to every Worker cold start for nothing.
 *
 * The key never leaves the Worker. It is a Cloudflare secret
 * (`wrangler secret put GEMINI_API_KEY`) in production and a line in
 * `.dev.vars` locally. The browser only ever talks to /api/recipes/.
 *
 * Every failure — no key, quota exhausted (429), timeout, malformed JSON —
 * returns null rather than throwing. The caller treats null as "use the
 * kitchen set", so a reader always gets recipes and never an error page.
 */

import { responseSchema, SYSTEM_PROMPT, userPrompt } from './prompt';
import type { RecipeRequest } from './types';

/**
 * Models tried in order. "-latest" aliases, so a model retirement on Google's
 * side does not silently break the tool.
 *
 * Lite first: it is fast, has the most free quota, and is plenty for a short
 * recipe. Full flash is the second try when lite is overloaded (503) or out of
 * quota (429) — on the day this shipped, flash itself was returning 503 "high
 * demand" while lite answered. Setting GEMINI_MODEL puts that model first.
 */
export const DEFAULT_MODELS = ['gemini-flash-lite-latest', 'gemini-flash-latest'];

/** Busy or out of quota: worth trying the next model. Anything else is not. */
const RETRYABLE = new Set([429, 500, 503]);

/** Tries each model in turn until one answers. */
export async function generateWithFallback(
  req: RecipeRequest,
  apiKey: string | undefined,
  preferred?: string,
): Promise<GeminiResult> {
  const models = preferred
    ? [preferred, ...DEFAULT_MODELS.filter((m) => m !== preferred)]
    : DEFAULT_MODELS;
  const reasons: string[] = [];
  for (const model of models) {
    const result = await generate(req, apiKey, model);
    if (result.ok) return result;
    reasons.push(`${model}: ${result.reason}`);
    if (!result.retryable) break;
  }
  return { ok: false, reason: reasons.join(' | ') };
}

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

export interface GeminiResult {
  ok: boolean;
  /** Parsed `recipes` array, unvalidated. guard.ts decides what survives. */
  recipes?: unknown[];
  /** For the Worker log only. Never sent to the browser. */
  reason?: string;
  /** True when another model might succeed where this one did not. */
  retryable?: boolean;
}

export async function generate(
  req: RecipeRequest,
  apiKey: string | undefined,
  model: string,
): Promise<GeminiResult> {
  if (!apiKey) return { ok: false, reason: 'no GEMINI_API_KEY set' };

  let res: Response;
  try {
    res = await fetch(`${ENDPOINT}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt(req) }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: responseSchema(req),
          temperature: 0.8,
        },
      }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch (err) {
    return { ok: false, reason: `fetch failed: ${(err as Error).name}`, retryable: true };
  }

  if (!res.ok) {
    // 429 = free quota used up for now. Body is logged trimmed; it can be long.
    const detail = (await res.text().catch(() => '')).slice(0, 300);
    return {
      ok: false,
      reason: `HTTP ${res.status} ${detail}`,
      retryable: RETRYABLE.has(res.status),
    };
  }

  try {
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    const parsed = JSON.parse(text) as { recipes?: unknown };
    if (!Array.isArray(parsed.recipes)) return { ok: false, reason: 'no recipes array' };
    return { ok: true, recipes: parsed.recipes };
  } catch {
    return { ok: false, reason: 'unparseable response' };
  }
}
