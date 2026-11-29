/**
 * The foods a reader can add to Recipe AI's "What else do you have?" box.
 *
 * ── Why a list and not free text ──────────────────────────────────────────
 * The box FEELS like free typing (it is a type-ahead), but only ids from this
 * list ever reach the server, and the server rejects anything else. That keeps
 * the guarantees in src/server/recipe/types.ts: nothing personal can be typed
 * into a prompt sent to Google's free tier, nobody can steer the model with
 * instructions, and the input space stays finite.
 *
 * ── What is deliberately missing ──────────────────────────────────────────
 * Anything the output guard (src/server/recipe/guard.ts) would reject, so a
 * reader is never offered an ingredient the tool then refuses to cook with:
 * alcohol of any kind (including wine vinegar), deli and cured lunch meats,
 * smoked fish, raw-milk and soft fresh cheeses (queso fresco, brie, feta),
 * and anything named "sprouts" — Brussels sprouts included, because the guard
 * matches the word.
 *
 * Published copy (the labels are shown to readers), so it lives under
 * src/content/ where the compliance gate scans it.
 *
 * Format: [id, English, Spanish]. The id is what the server and prompt see.
 * ⚠️ A fluent speaker should read the Spanish, as with all site copy.
 */

import type { Locale } from '../../config';

type Row = readonly [id: string, en: string, es: string];

const ROWS = [
  // Eggs, meat, fish, beans
  ['eggs', 'eggs', 'huevos'],
  ['chicken-breast', 'chicken breast', 'pechuga de pollo'],
  ['chicken-thighs', 'chicken thighs', 'muslos de pollo'],
  ['ground-beef', 'ground beef', 'carne molida de res'],
  ['ground-turkey', 'ground turkey', 'carne molida de pavo'],
  ['pork-chops', 'pork chops', 'chuletas de cerdo'],
  ['bacon', 'bacon', 'tocino'],
  ['canned-tuna', 'canned tuna', 'atún en lata'],
  ['salmon', 'salmon fillet', 'filete de salmón'],
  ['tilapia', 'tilapia', 'tilapia'],
  ['shrimp', 'shrimp', 'camarones'],
  ['tofu', 'tofu', 'tofu'],
  ['black-beans', 'black beans', 'frijoles negros'],
  ['pinto-beans', 'pinto beans', 'frijoles pintos'],
  ['kidney-beans', 'kidney beans', 'frijoles rojos'],
  ['refried-beans', 'refried beans', 'frijoles refritos'],
  ['chickpeas', 'chickpeas', 'garbanzos'],
  ['lentils', 'lentils', 'lentejas'],
  ['peanut-butter', 'peanut butter', 'crema de cacahuate'],

  // Grains, bread, starches
  ['rice', 'white rice', 'arroz blanco'],
  ['brown-rice', 'brown rice', 'arroz integral'],
  ['pasta', 'pasta', 'pasta'],
  ['spaghetti', 'spaghetti', 'espagueti'],
  ['macaroni', 'macaroni', 'macarrones'],
  ['egg-noodles', 'egg noodles', 'fideos de huevo'],
  ['ramen-noodles', 'ramen noodles', 'fideos ramen'],
  ['couscous', 'couscous', 'cuscús'],
  ['quinoa', 'quinoa', 'quinoa'],
  ['oats', 'oats', 'avena'],
  ['bread', 'bread', 'pan'],
  ['pita', 'pita bread', 'pan pita'],
  ['flour-tortillas', 'flour tortillas', 'tortillas de harina'],
  ['corn-tortillas', 'corn tortillas', 'tortillas de maíz'],
  ['crackers', 'crackers', 'galletas saladas'],
  ['flour', 'flour', 'harina'],
  ['cornmeal', 'cornmeal', 'harina de maíz'],
  ['breadcrumbs', 'breadcrumbs', 'pan molido'],
  ['potatoes', 'potatoes', 'papas'],
  ['sweet-potatoes', 'sweet potatoes', 'camotes'],

  // Dairy (pasteurized, store-bought)
  ['milk', 'milk', 'leche'],
  ['butter', 'butter', 'mantequilla'],
  ['plain-yogurt', 'plain yogurt', 'yogur natural'],
  ['sour-cream', 'sour cream', 'crema agria'],
  ['heavy-cream', 'heavy cream', 'crema para batir'],
  ['cheddar', 'cheddar cheese', 'queso cheddar'],
  ['mozzarella', 'mozzarella cheese', 'queso mozzarella'],
  ['parmesan', 'parmesan cheese', 'queso parmesano'],
  ['monterey-jack', 'Monterey Jack cheese', 'queso Monterey Jack'],
  ['shredded-cheese', 'shredded cheese', 'queso rallado'],
  ['cream-cheese', 'cream cheese', 'queso crema'],
  ['cottage-cheese', 'cottage cheese', 'requesón'],

  // Vegetables
  ['onion', 'onion', 'cebolla'],
  ['red-onion', 'red onion', 'cebolla morada'],
  ['green-onions', 'green onions', 'cebollín'],
  ['garlic', 'garlic', 'ajo'],
  ['tomatoes', 'tomatoes', 'tomates'],
  ['cherry-tomatoes', 'cherry tomatoes', 'tomates cherry'],
  ['canned-tomatoes', 'canned tomatoes', 'tomate en lata'],
  ['tomato-sauce', 'tomato sauce', 'salsa de tomate'],
  ['tomato-paste', 'tomato paste', 'pasta de tomate'],
  ['carrots', 'carrots', 'zanahorias'],
  ['celery', 'celery', 'apio'],
  ['bell-pepper', 'bell pepper', 'pimiento'],
  ['jalapeno', 'jalapeño', 'chile jalapeño'],
  ['poblano', 'poblano pepper', 'chile poblano'],
  ['zucchini', 'zucchini', 'calabacita'],
  ['yellow-squash', 'yellow squash', 'calabaza amarilla'],
  ['butternut-squash', 'butternut squash', 'calabaza butternut'],
  ['cucumber', 'cucumber', 'pepino'],
  ['broccoli', 'broccoli', 'brócoli'],
  ['cauliflower', 'cauliflower', 'coliflor'],
  ['cabbage', 'cabbage', 'repollo'],
  ['lettuce', 'lettuce', 'lechuga'],
  ['corn', 'corn', 'maíz'],
  ['canned-corn', 'canned corn', 'maíz en lata'],
  ['peas', 'peas', 'chícharos'],
  ['green-beans', 'green beans', 'ejotes'],
  ['mushrooms', 'mushrooms', 'champiñones'],
  ['eggplant', 'eggplant', 'berenjena'],
  ['avocado', 'avocado', 'aguacate'],
  ['frozen-vegetables', 'frozen mixed vegetables', 'verduras congeladas'],

  // Fruit
  ['lemon', 'lemon', 'limón amarillo'],
  ['lime', 'lime', 'limón'],
  ['apples', 'apples', 'manzanas'],
  ['bananas', 'bananas', 'plátanos'],
  ['oranges', 'oranges', 'naranjas'],
  ['strawberries', 'strawberries', 'fresas'],
  ['blueberries', 'blueberries', 'arándanos'],
  ['mango', 'mango', 'mango'],
  ['pineapple', 'pineapple', 'piña'],
  ['raisins', 'raisins', 'pasas'],

  // Pantry, sauces, seasonings
  ['olive-oil', 'olive oil', 'aceite de oliva'],
  ['vegetable-oil', 'vegetable oil', 'aceite vegetal'],
  ['chicken-broth', 'chicken broth', 'caldo de pollo'],
  ['vegetable-broth', 'vegetable broth', 'caldo de verduras'],
  ['coconut-milk', 'coconut milk', 'leche de coco'],
  ['soy-sauce', 'soy sauce', 'salsa de soya'],
  ['salsa', 'salsa', 'salsa'],
  ['hot-sauce', 'hot sauce', 'salsa picante'],
  ['ketchup', 'ketchup', 'cátsup'],
  ['mustard', 'mustard', 'mostaza'],
  ['mayonnaise', 'mayonnaise', 'mayonesa'],
  ['honey', 'honey', 'miel'],
  ['sugar', 'sugar', 'azúcar'],
  ['brown-sugar', 'brown sugar', 'azúcar morena'],
  ['white-vinegar', 'white vinegar', 'vinagre blanco'],
  ['apple-cider-vinegar', 'apple cider vinegar', 'vinagre de manzana'],
  ['rice-vinegar', 'rice vinegar', 'vinagre de arroz'],
  ['cornstarch', 'cornstarch', 'fécula de maíz'],
  ['baking-powder', 'baking powder', 'polvo para hornear'],
  ['cumin', 'cumin', 'comino'],
  ['chili-powder', 'chili powder', 'chile en polvo'],
  ['paprika', 'paprika', 'pimentón'],
  ['cinnamon', 'cinnamon', 'canela'],
  ['curry-powder', 'curry powder', 'curry en polvo'],
  ['garlic-powder', 'garlic powder', 'ajo en polvo'],
  ['onion-powder', 'onion powder', 'cebolla en polvo'],
  ['red-pepper-flakes', 'red pepper flakes', 'hojuelas de chile'],
  ['italian-seasoning', 'Italian seasoning', 'sazonador italiano'],
  ['ginger', 'ginger', 'jengibre'],
  ['sesame-seeds', 'sesame seeds', 'ajonjolí'],
  ['peanuts', 'peanuts', 'cacahuates'],
  ['almonds', 'almonds', 'almendras'],
  ['walnuts', 'walnuts', 'nueces'],
  ['sunflower-seeds', 'sunflower seeds', 'semillas de girasol'],
] as const satisfies readonly Row[];

export type PantryId = (typeof ROWS)[number][0];

export const PANTRY_IDS: readonly PantryId[] = ROWS.map((r) => r[0]);

/** Most a reader can add. Keeps prompts short and recipes focused. */
export const MAX_PANTRY = 12;

const EN = new Map<string, string>(ROWS.map((r) => [r[0], r[1]]));

/** English name, for the prompt. The model writes the recipe in the reader's language. */
export function pantryName(id: PantryId): string {
  return EN.get(id) ?? id;
}

/**
 * The list the type-ahead searches, in the page language. Each entry also
 * carries the other language's name, so a bilingual household finds "eggs"
 * on the Spanish page and "huevos" on the English one.
 */
export function pantryOptions(locale: Locale): { id: PantryId; label: string; alt: string }[] {
  return ROWS.map(([id, en, es]) => ({
    id,
    label: locale === 'es' ? es : en,
    alt: locale === 'es' ? en : es,
  })).sort((a, b) => a.label.localeCompare(b.label, locale));
}
