/**
 * Shared shapes for the Recipe AI request and response.
 *
 * ── Why the input is a closed set ─────────────────────────────────────────
 * The browser sends herb ids from src/crops.ts, food ids from the pantry list
 * (src/content/recipes/pantry.ts), two numbers, and a locale. Nothing else.
 * The pantry box is a type-ahead, not free text, and that is deliberate:
 *
 *   1. No personal data can reach Google. The free Gemini tier uses prompts to
 *      improve Google's products, and this site's readers are pregnant and
 *      postpartum mothers. A closed form means there is nothing to leak.
 *   2. No prompt injection. Nobody can turn the endpoint into a free chatbot
 *      running on our key, because there is no field to type instructions into.
 *   3. A finite set of possible requests. Every answer is cached, so a
 *      repeated selection never calls Gemini twice. The pantry type-ahead
 *      (src/content/recipes/pantry.ts) widens that set a lot, so caching now
 *      helps common selections rather than capping total usage; the per-IP
 *      rate limit is what bounds abuse.
 *
 * ⚠️ Do not turn the pantry type-ahead into a free-text field without
 * reading the three points above. Each one breaks.
 */

import { CROPS, type CropId } from '../../crops';
import { LOCALES, type Locale } from '../../config';
import { MAX_PANTRY, PANTRY_IDS, type PantryId } from '../../content/recipes/pantry';

export const HERB_IDS = CROPS.map((c) => c.id) as readonly CropId[];

/** Exact-minutes box bounds. */
export const MINUTES = { min: 5, max: 180, default: 30 } as const;

/** Recipe-count picker bounds. */
export const COUNT = { min: 1, max: 5, default: 3 } as const;

/** "Show me different ideas" cycles through this many cached answers per input. */
export const VARIANTS = 3;

export interface RecipeRequest {
  herbs: CropId[];
  /** Other foods the reader has, from the closed list in pantry.ts. */
  pantry: PantryId[];
  /**
   * Time limit in minutes, ROUNDED DOWN to a multiple of 5. Rounding down
   * means a cached answer never exceeds what the reader typed (27 -> 25),
   * and keeps the number of distinct cache entries manageable.
   */
  minutes: number;
  count: number;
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

function intIn(value: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

/**
 * Parses an untrusted request body. Returns null on anything unexpected —
 * the endpoint answers 400 rather than guessing what was meant. Unknown herb
 * or pantry ids are an error, not silently dropped: the UI can only send real
 * ones, so anything else did not come from the page.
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

  const rawPantry = b.pantry ?? [];
  if (!Array.isArray(rawPantry) || rawPantry.length > MAX_PANTRY) return null;
  const pantry = [...new Set(rawPantry)];
  if (
    !pantry.every((p): p is PantryId => typeof p === 'string' && PANTRY_IDS.includes(p as PantryId))
  ) {
    return null;
  }

  const exact = intIn(b.minutes, MINUTES.min, MINUTES.max, MINUTES.default);
  const minutes = Math.max(MINUTES.min, Math.floor(exact / 5) * 5);
  const count = intIn(b.count, COUNT.min, COUNT.max, COUNT.default);
  const locale = LOCALES.includes(b.locale as Locale) ? (b.locale as Locale) : 'en';
  const v = Number(b.variant);
  const variant = Number.isInteger(v) && v >= 0 ? v % VARIANTS : 0;

  // Canonical order, so the same selection in any order shares a cache entry.
  herbs.sort((a, b2) => HERB_IDS.indexOf(a) - HERB_IDS.indexOf(b2));
  pantry.sort();

  return { herbs, pantry, minutes, count, locale, variant };
}

export function cacheKey(req: RecipeRequest): string {
  return [
    'v2',
    req.locale,
    `m${req.minutes}`,
    `n${req.count}`,
    req.variant,
    req.herbs.join('+'),
    req.pantry.join('+') || '-',
  ].join(':');
}
