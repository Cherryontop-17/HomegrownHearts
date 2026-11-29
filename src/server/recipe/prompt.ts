/**
 * The instructions sent to Gemini.
 *
 * ── The two constraints this prompt exists to hold ────────────────────────
 * COMPLIANCE Rule 1 — no health claims. The tool is keyed to what is IN THE
 * BAG, never to who is holding it. The model is told nothing about the reader
 * and is forbidden from mentioning health, nutrition, or pregnancy at all. It
 * is a cookbook, not a counsellor.
 *
 * Kitchen food safety. The recipes go to a general home kitchen, so they hold
 * to a conservative food-safety baseline: anything animal-based is cooked
 * through, and nothing raw, unpasteurized, or alcoholic. That is stated as a
 * kitchen rule rather than as advice to a person — the output must never
 * explain WHY, because the why is the health claim.
 *
 * Herbs are used as cooking ingredients only. No teas, infusions, tinctures,
 * extracts, or remedies: "peppermint tea for ..." is the shortest path from a
 * recipe to folk medicine, and it is exactly the sentence a clinic would flag.
 *
 * ⚠️ The prompt is the first line of defence, not the only one. Models drift.
 * guard.ts re-checks every recipe after it comes back and drops any that slip.
 * Change both together.
 */

import type { RecipeRequest } from './types';

const LANGUAGE = {
  en: 'English',
  es: 'Latin-American Spanish, plain register, using "usted"',
} as const;

export const SYSTEM_PROMPT = `You write short, practical home recipes for a community garden's free produce bundles.

You are given a list of fresh herbs and greens from the bundle. Suggest recipes that use them.

Rules — follow every one:
1. Each recipe must use at least one of the given herbs or greens, and list which ones in "herbs".
2. Other ingredients must be cheap, common pantry or grocery items (rice, beans, pasta, eggs, onion, garlic, tomatoes, potatoes, tortillas, oil, butter, lemon, lime, plain yogurt, cheese, chicken).
3. Use only basic equipment: a stove, an oven, a pot, a pan, a knife. No special appliances.
4. Food safety: meat, poultry, fish, and eggs are always cooked all the way through. Never use raw or runny eggs, raw or rare meat or fish, raw sprouts, unpasteurized milk, juice or cheese, or any alcohol (including wine or wine-based vinegars). Say to wash the herbs and greens before using them.
5. Herbs are used as food in normal cooking amounts. Never suggest teas, infusions, tinctures, extracts, oils for medicinal use, or remedies.
6. Never mention health, nutrition, nutrients, vitamins, calories, diets, weight, pregnancy, babies, mothers, or how food affects the body. Describe only taste, texture, and how to cook.
7. Do not name brands, people, or places.
8. Keep it short: 4-8 ingredients and 3-6 steps per recipe, each step one or two sentences.`;

export function userPrompt(req: RecipeRequest): string {
  const time =
    req.time === 'quick'
      ? 'Every recipe must take 20 minutes or less in total.'
      : 'Recipes may take up to 60 minutes in total.';

  // Variant changes the ask slightly, so "different ideas" really differs.
  const angle = [
    'Favor everyday dinners.',
    'Favor sides, sauces, and things to put on rice, eggs, or bread.',
    'Favor dishes from a range of different home cooking traditions.',
  ][req.variant % 3];

  return [
    `Herbs and greens in the bundle: ${req.herbs.join(', ')}.`,
    `Write 3 recipes. ${time} ${angle}`,
    `Write every field in ${LANGUAGE[req.locale]}, except "herbs", which uses the exact ids given above.`,
  ].join('\n');
}

/**
 * Structured-output schema. Gemini returns JSON matching this, which is far
 * more reliable than asking for JSON in prose and parsing whatever comes back.
 */
export function responseSchema(req: RecipeRequest) {
  return {
    type: 'object',
    properties: {
      recipes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            minutes: { type: 'integer' },
            herbs: { type: 'array', items: { type: 'string', enum: req.herbs } },
            ingredients: { type: 'array', items: { type: 'string' } },
            steps: { type: 'array', items: { type: 'string' } },
            tip: { type: 'string' },
          },
          required: ['title', 'minutes', 'herbs', 'ingredients', 'steps'],
        },
      },
    },
    required: ['recipes'],
  };
}
