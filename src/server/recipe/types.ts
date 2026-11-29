/**
 * Shared shapes for the Recipe AI request and response.
 *
 * ── Why the input is a closed set ─────────────────────────────────────────
 * The browser sends herb IDS from src/crops.ts, a time preference, and a
 * locale. Nothing else. There is no free-text box, and that is deliberate:
 *
 *   1. No personal data can reach Google. The free Gemini tier uses prompts to
 *      improve Google's products, and this site's readers are pregnant and
 *      postpartum mothers. A closed form means there is nothing to leak.
 *   2. No prompt injection. Nobody can turn the endpoint into a free chatbot
 *      running on our key, because there is no field to type instructions into.
 *   3. A bounded number of distinct requests. 7 herbs give 127 combinations,
 *      x 2 time options x 2 locales x VARIANTS. Every answer is cached, so the
 *      most Gemini calls this tool can ever make per cache lifetime is a fixed,
 *      small number — no matter how much traffic or abuse it gets.
 *
 * ⚠️ Do not add a free-text field ("anything else in your fridge?") without
 * reading the three points above. Each one breaks.
 */

import { CROPS, type CropId } from '../../crops';
import { LOCALES, type Locale } from '../../config';

export const HERB_IDS = CROPS.map((c) => c.id) as readonly CropId[];

export const TIME_OPTIONS = ['any', 'quick'] as const;
export type TimeOption = (typeof TIME_OPTIONS)[number];

/** "Show me different ideas" cycles through this many cached answers per input. */
export const VARIANTS = 3;

export interface RecipeRequest {
  herbs: CropId[];
  time: TimeOption;
  locale: Locale;
  variant: number;
}

export interface Recipe {
  title: string;
  minutes: number;
  /** Which of the requested herbs this recipe uses. Always a subset of the request. */
  herbs: CropId[];
  ingredients: string[];
  steps: string[];
  tip?: string;
}

export interface RecipeResponse {
  recipes: Recipe[];
  /** `ai` = written by Gemini and passed the guard. `kitchen` = our own fallback set. */
  source: 'ai' | 'kitchen';
}

/**
 * Parses an untrusted request body. Returns null on anything unexpected —
 * the endpoint answers 400 rather than guessing what was meant.
 */
export function parseRequest(body: unknown): RecipeRequest | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;

  if (!Array.isArray(b.herbs) || b.herbs.length === 0 || b.herbs.length > HERB_IDS.length) {
    return null;
  }
  const herbs = [...new Set(b.herbs)];
  if (!herbs.every((h): h is CropId => typeof h === 'string' && HERB_IDS.includes(h as CropId))) {
    return null;
  }

  const time = TIME_OPTIONS.includes(b.time as TimeOption) ? (b.time as TimeOption) : 'any';
  const locale = LOCALES.includes(b.locale as Locale) ? (b.locale as Locale) : 'en';
  const v = Number(b.variant);
  const variant = Number.isInteger(v) && v >= 0 ? v % VARIANTS : 0;

  // Sorted in crop order, so ["kale","basil"] and ["basil","kale"] share a cache entry.
  herbs.sort((a, b2) => HERB_IDS.indexOf(a) - HERB_IDS.indexOf(b2));

  return { herbs, time, locale, variant };
}

export function cacheKey(req: RecipeRequest): string {
  return `v1:${req.locale}:${req.time}:${req.variant}:${req.herbs.join('+')}`;
}
