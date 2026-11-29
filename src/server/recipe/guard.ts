/**
 * Post-generation guard. Every AI recipe passes through here before a reader
 * sees it.
 *
 * The prompt asks the model to follow the rules; this file checks that it did.
 * A recipe that fails ANY check is dropped — not edited, not softened. If
 * nothing survives, the endpoint serves the static kitchen set instead. A
 * false positive costs one recipe suggestion; a false negative is a health
 * claim or an unsafe instruction published to a pregnant reader under our
 * name. The asymmetry is the whole design, so the lists below lean broad.
 *
 * Mirrors the intent of scripts/check-compliance.mjs (Rule 1), extended with
 * food-safety and "herbal remedy" terms that only matter for generated text.
 *
 * Matching is Unicode-aware (`\p{L}` boundaries), because `\b` treats "é" as
 * a non-letter and would never match Spanish words like "té".
 */

import type { CropId } from '../../crops';
import type { Recipe } from './types';

/**
 * Whole-word match on any term. `*` anywhere means "plus any letters", so
 * `huevo* crudo*` matches "huevos crudos". Spaces match any whitespace.
 */
function words(terms: string[]): RegExp {
  const body = terms
    .map((t) =>
      t
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '\\p{L}*')
        .replace(/\s+/g, '\\s+'),
    )
    .join('|');
  return new RegExp(`(?<!\\p{L})(?:${body})(?!\\p{L})`, 'iu');
}

const BANNED: { why: string; pattern: RegExp }[] = [
  {
    why: 'health or nutrition',
    pattern: words([
      'health*',
      'salud*',
      'nutri*',
      'vitamin*',
      'mineral*',
      'protein*',
      'proteína*',
      'calori*',
      'caloría*',
      'fiber',
      'fibre',
      'fibra',
      'antioxidant*',
      'antioxidante*',
      'immun*',
      'inmun*',
      'detox*',
      'superfood*',
      'superalimento*',
      'benefit*',
      'benefici*',
      'good for',
      'bueno para',
      'buena para',
      'wellness',
      'bienestar',
      'diet*',
      'dieta*',
      'weight',
      'peso',
      'folate',
      'folato',
      'folic',
      'fólico',
      'ácido fólico',
      'omega*',
      'digest*',
      'digesti*',
      'nausea*',
      'náusea*',
      'bloat*',
      'inflamm*',
      'inflama*',
      'remed*',
      'medicin*',
      'medicinal*',
      'heal*',
      'cure*',
      'curar*',
      'cura',
      'treat*',
      'sooth*',
      'calm*',
      'calma*',
      'alivi*',
      'relie*',
      'boost*',
      'energ*',
    ]),
  },
  {
    // `iron` only when it is not cookware.
    why: 'nutrient (iron)',
    pattern:
      /(?<!cast[- ])(?<!\p{L})iron(?!\p{L})(?!\s+(?:skillet|pan))|(?<!\p{L})hierro(?!\p{L})(?!\s+fundido)/iu,
  },
  {
    why: 'pregnancy or the reader',
    pattern: words([
      'pregnan*',
      'embaraz*',
      'prenatal*',
      'postpartum',
      'posparto',
      'postparto',
      'baby',
      'babies',
      'bebé*',
      'bebe',
      'fetal',
      'fetus',
      'feto',
      'mom',
      'moms',
      'mommy',
      'momma',
      'mother*',
      'mamá*',
      'madre*',
      'breastfe*',
      'lactan*',
      'lactancia',
      'trimester*',
      'trimestre*',
      'expecting',
    ]),
  },
  {
    why: 'raw or undercooked animal food',
    pattern: words([
      'raw egg*',
      'huevo* crudo*',
      'huevo* tibio*',
      'runny',
      'soft-boiled',
      'soft boiled',
      'poached',
      'pochado*',
      'sunny side up',
      'over easy',
      'yema* líquida*',
      'mayonesa casera',
      'homemade mayo*',
      'rare',
      'medium rare',
      'medium-rare',
      'poco hecho*',
      'término medio',
      'sushi',
      'sashimi',
      'ceviche',
      'tartare',
      'carpaccio',
      'crudo de',
      'raw fish',
      'raw meat',
      'raw chicken',
      'raw beef',
      'raw pork',
      'raw shellfish',
      'oyster*',
      'ostra*',
      'ostión*',
      'sprout*',
      'brote*',
      'germinado*',
      'smoked salmon',
      'salmón ahumado',
      'lox',
      'deli meat*',
      'embutido*',
      'pâté',
      'paté',
    ]),
  },
  {
    why: 'unpasteurized product',
    pattern: words([
      'unpasteuri*',
      'sin pasteurizar',
      'no pasteurizad*',
      'raw milk',
      'leche cruda',
      'leche bronca',
      'queso fresco casero',
      'fresh-squeezed',
      'recién exprimido*',
    ]),
  },
  {
    why: 'alcohol',
    pattern: words([
      'alcohol*',
      'wine*',
      'vino*',
      'beer*',
      'cerveza*',
      'rum',
      'ron',
      'vodka',
      'tequila',
      'mezcal',
      'whisk*',
      'brandy',
      'coñac',
      'cognac',
      'liquor*',
      'liqueur*',
      'licor*',
      'sake',
      'mirin',
      'sherry',
      'jerez',
      'marsala',
      'champagne',
      'champán',
      'cava',
      'prosecco',
      'bourbon',
      'gin',
      'ginebra',
      'vermouth',
      'vermut',
    ]),
  },
  {
    why: 'herb used as a remedy',
    pattern: words([
      'tea',
      'teas',
      'té',
      'tés',
      'tisane*',
      'tisana*',
      'infusion*',
      'infusión',
      'infusiones',
      'infuse*',
      'infundir',
      'decoction*',
      'tincture*',
      'tintura*',
      'extract*',
      'extracto*',
      'essential oil*',
      'aceite* esencial*',
      'supplement*',
      'suplement*',
      'capsule*',
      'cápsula*',
      'dose*',
      'dosis',
      'steep*',
      'remojar las hojas',
    ]),
  },
];

const MAX = { title: 80, item: 160, step: 400, tip: 240, ingredients: 12, steps: 8 } as const;

function clean(s: unknown, max: number): string | null {
  if (typeof s !== 'string') return null;
  // Collapse whitespace and strip markup characters. Rendering uses
  // textContent, so this is tidiness rather than the XSS defence.
  const out = s.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
  return out.length > 0 && out.length <= max ? out : null;
}

function cleanList(list: unknown, maxItems: number, maxLen: number): string[] | null {
  if (!Array.isArray(list) || list.length === 0 || list.length > maxItems) return null;
  const out = list.map((s) => clean(s, maxLen));
  return out.every((s): s is string => s !== null) ? out : null;
}

/** Which banned category a piece of text hits, or null if it is clean. */
export function violation(text: string): string | null {
  for (const { why, pattern } of BANNED) {
    if (pattern.test(text)) return why;
  }
  return null;
}

/**
 * Validates one recipe from the model. Returns a clean copy, or null to drop it.
 */
export function checkRecipe(
  raw: unknown,
  requested: readonly CropId[],
  maxMinutes: number,
): Recipe | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;

  const title = clean(r.title, MAX.title);
  const ingredients = cleanList(r.ingredients, MAX.ingredients, MAX.item);
  const steps = cleanList(r.steps, MAX.steps, MAX.step);
  const tip = r.tip === undefined || r.tip === '' ? undefined : clean(r.tip, MAX.tip);
  if (!title || !ingredients || !steps || tip === null) return null;

  const minutes = Number(r.minutes);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > maxMinutes) return null;

  if (!Array.isArray(r.herbs)) return null;
  const herbs = [...new Set(r.herbs)].filter((h): h is CropId => requested.includes(h as CropId));
  if (herbs.length === 0) return null;

  const all = [title, ...ingredients, ...steps, tip ?? ''].join('\n');
  if (violation(all)) return null;

  return { title, minutes, herbs, ingredients, steps, ...(tip ? { tip } : {}) };
}
