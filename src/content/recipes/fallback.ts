/**
 * The kitchen set: one hand-written recipe per crop, in both languages.
 *
 * Served by /api/recipes/ whenever Gemini cannot answer — no key configured,
 * the free daily quota used up, an outage, or every AI recipe failing the
 * guard. The reader still gets something useful, and the page labels it as
 * "from our kitchen notes" rather than passing it off as AI output.
 *
 * Published copy, so it lives under src/content/ where the compliance gate
 * scans it. Same rules as everything else on the site: taste and method only,
 * nothing about what the food does to a person. Food-safety baseline matches
 * src/server/recipe/prompt.ts — animal foods cooked through, nothing raw,
 * unpasteurized, or alcoholic.
 *
 * ⚠️ A fluent speaker should read the Spanish, as with all site copy.
 */

import type { CropId } from '../../crops';
import type { Locale } from '../../config';
import type { Recipe } from '../../server/recipe/types';

type Entry = Record<Locale, Omit<Recipe, 'herbs'>>;

export const KITCHEN: Record<CropId, Entry> = {
  basil: {
    en: {
      title: 'Tomato basil pasta',
      minutes: 20,
      ingredients: [
        'Pasta, about 8 oz',
        '2 tomatoes, chopped (or 1 can diced tomatoes)',
        '2 cloves garlic, sliced',
        '2 tablespoons olive oil',
        'A handful of basil leaves',
        'Salt and grated cheese to finish',
      ],
      steps: [
        'Wash the basil and pat it dry. Boil the pasta in salted water until tender.',
        'While it cooks, warm the oil in a pan and cook the garlic for one minute without browning.',
        'Add the tomatoes with a pinch of salt and simmer for 8 to 10 minutes until saucy.',
        'Drain the pasta, toss it in the sauce, and tear the basil over the top just before serving.',
      ],
      tip: 'Add basil at the end. Heat turns it dark and dulls the flavor.',
    },
    es: {
      title: 'Pasta con tomate y albahaca',
      minutes: 20,
      ingredients: [
        'Pasta, unos 225 g',
        '2 tomates picados (o 1 lata de tomate en cubos)',
        '2 dientes de ajo en láminas',
        '2 cucharadas de aceite de oliva',
        'Un puñado de hojas de albahaca',
        'Sal y queso rallado para terminar',
      ],
      steps: [
        'Lave la albahaca y séquela. Cueza la pasta en agua con sal hasta que esté tierna.',
        'Mientras tanto, caliente el aceite en un sartén y cocine el ajo un minuto sin dorarlo.',
        'Agregue los tomates con una pizca de sal y cocine a fuego bajo de 8 a 10 minutos.',
        'Escurra la pasta, mézclela con la salsa y corte la albahaca con las manos encima al servir.',
      ],
      tip: 'Ponga la albahaca al final. El calor la oscurece y le quita sabor.',
    },
  },

  kale: {
    en: {
      title: 'Garlic skillet kale',
      minutes: 15,
      ingredients: [
        '1 bunch kale',
        '1 tablespoon oil or butter',
        '2 cloves garlic, sliced',
        'A pinch of salt',
        'A squeeze of lemon',
      ],
      steps: [
        'Wash the kale well, strip the leaves off the tough stems, and tear them into pieces.',
        'Warm the oil in a large pan over medium heat and cook the garlic for 30 seconds.',
        'Add the kale with a splash of water and the salt. Stir until wilted and tender, 5 to 7 minutes.',
        'Finish with lemon. Serve beside rice, beans, or eggs.',
      ],
      tip: 'Chop the stems small and cook them two minutes before the leaves.',
    },
    es: {
      title: 'Col rizada salteada con ajo',
      minutes: 15,
      ingredients: [
        '1 manojo de col rizada (kale)',
        '1 cucharada de aceite o mantequilla',
        '2 dientes de ajo en láminas',
        'Una pizca de sal',
        'Un chorrito de limón',
      ],
      steps: [
        'Lave bien la col rizada, separe las hojas de los tallos duros y córtelas en trozos.',
        'Caliente el aceite en un sartén grande a fuego medio y cocine el ajo 30 segundos.',
        'Agregue la col con un chorrito de agua y la sal. Mueva hasta que esté suave, de 5 a 7 minutos.',
        'Termine con limón. Sirva con arroz, frijoles o huevos.',
      ],
      tip: 'Pique los tallos muy finos y cocínelos dos minutos antes que las hojas.',
    },
  },

  peppermint: {
    en: {
      title: 'Cucumber mint yogurt sauce',
      minutes: 10,
      ingredients: [
        '1 cup plain yogurt',
        '1 small cucumber, grated',
        '10 to 12 peppermint leaves, finely chopped',
        '1 small clove garlic, grated',
        'A pinch of salt',
        'A squeeze of lemon',
      ],
      steps: [
        'Wash the mint and cucumber. Grate the cucumber and squeeze out the extra water with your hands.',
        'Stir everything together in a bowl.',
        'Rest it in the fridge for 10 minutes so the flavors come together.',
        'Spoon it over rice, roasted potatoes, grilled chicken, or warm tortillas.',
      ],
      tip: 'Keeps covered in the fridge for two days.',
    },
    es: {
      title: 'Salsa de yogur con pepino y menta',
      minutes: 10,
      ingredients: [
        '1 taza de yogur natural',
        '1 pepino pequeño rallado',
        '10 a 12 hojas de menta picadas finas',
        '1 diente de ajo pequeño rallado',
        'Una pizca de sal',
        'Un chorrito de limón',
      ],
      steps: [
        'Lave la menta y el pepino. Ralle el pepino y exprímalo con las manos para quitarle el agua.',
        'Mezcle todo en un tazón.',
        'Déjelo en el refrigerador 10 minutos para que se mezclen los sabores.',
        'Sírvalo sobre arroz, papas al horno, pollo a la plancha o tortillas calientes.',
      ],
      tip: 'Tapado en el refrigerador, dura dos días.',
    },
  },

  cilantro: {
    en: {
      title: 'Cilantro lime rice',
      minutes: 25,
      ingredients: [
        '1 cup long-grain rice',
        '2 cups water',
        '1 tablespoon oil or butter',
        '1 lime, juiced',
        'A big handful of cilantro, chopped',
        '1/2 teaspoon salt',
      ],
      steps: [
        'Rinse the rice until the water runs mostly clear. Wash and chop the cilantro, stems and all.',
        'Bring the water, oil, and salt to a boil. Stir in the rice, cover, and cook on low for 15 to 18 minutes.',
        'Take it off the heat and leave it covered for 5 minutes.',
        'Fluff with a fork and stir in the lime juice and cilantro.',
      ],
      tip: 'The stems have as much flavor as the leaves. Use both.',
    },
    es: {
      title: 'Arroz con cilantro y limón',
      minutes: 25,
      ingredients: [
        '1 taza de arroz de grano largo',
        '2 tazas de agua',
        '1 cucharada de aceite o mantequilla',
        'El jugo de 1 limón',
        'Un buen puñado de cilantro picado',
        '1/2 cucharadita de sal',
      ],
      steps: [
        'Enjuague el arroz hasta que el agua salga casi clara. Lave y pique el cilantro con todo y tallos.',
        'Hierva el agua con el aceite y la sal. Agregue el arroz, tape y cocine a fuego bajo de 15 a 18 minutos.',
        'Retírelo del fuego y déjelo tapado 5 minutos.',
        'Suéltelo con un tenedor y mezcle el jugo de limón y el cilantro.',
      ],
      tip: 'Los tallos tienen tanto sabor como las hojas. Use los dos.',
    },
  },

  spinach: {
    en: {
      title: 'Spinach and chickpea skillet',
      minutes: 20,
      ingredients: [
        '1 can chickpeas, drained and rinsed',
        '2 big handfuls spinach',
        '1 small onion, chopped',
        '2 cloves garlic, chopped',
        '1 can diced tomatoes',
        '1 teaspoon cumin',
        '1 tablespoon oil and salt to taste',
      ],
      steps: [
        'Wash the spinach well, since grit hides in the leaves.',
        'Cook the onion in the oil over medium heat until soft, about 5 minutes. Add the garlic and cumin for 1 minute.',
        'Add the tomatoes and chickpeas and simmer for 8 minutes.',
        'Stir in the spinach a handful at a time until it wilts. Season with salt and serve with rice or bread.',
      ],
      tip: 'A big pile of spinach cooks down to very little, so add more than looks right.',
    },
    es: {
      title: 'Garbanzos con espinaca en sartén',
      minutes: 20,
      ingredients: [
        '1 lata de garbanzos escurridos y enjuagados',
        '2 puñados grandes de espinaca',
        '1 cebolla pequeña picada',
        '2 dientes de ajo picados',
        '1 lata de tomate en cubos',
        '1 cucharadita de comino',
        '1 cucharada de aceite y sal al gusto',
      ],
      steps: [
        'Lave bien la espinaca, porque la tierra se esconde entre las hojas.',
        'Cocine la cebolla en el aceite a fuego medio hasta que esté suave, unos 5 minutos. Agregue el ajo y el comino por 1 minuto.',
        'Añada el tomate y los garbanzos y cocine a fuego bajo 8 minutos.',
        'Agregue la espinaca de a puñados hasta que se marchite. Sazone con sal y sirva con arroz o pan.',
      ],
      tip: 'Un montón de espinaca se reduce muchísimo, así que ponga más de lo que parece.',
    },
  },

  dill: {
    en: {
      title: 'Buttered dill potatoes',
      minutes: 25,
      ingredients: [
        '1 1/2 lb small potatoes, halved',
        '2 tablespoons butter',
        'A small handful of dill, chopped',
        '1/2 teaspoon salt, plus more for the water',
        'Black pepper',
      ],
      steps: [
        'Wash the potatoes and the dill.',
        'Cover the potatoes with cold salted water, bring to a boil, and cook until a fork slides in easily, 12 to 15 minutes.',
        'Drain and return them to the warm pot with the butter, salt, and pepper.',
        'Toss in the dill and serve.',
      ],
      tip: 'Dill loses its flavor fast when cooked. Stir it in off the heat.',
    },
    es: {
      title: 'Papas con mantequilla y eneldo',
      minutes: 25,
      ingredients: [
        '700 g de papas pequeñas partidas a la mitad',
        '2 cucharadas de mantequilla',
        'Un puñado pequeño de eneldo picado',
        '1/2 cucharadita de sal, y más para el agua',
        'Pimienta negra',
      ],
      steps: [
        'Lave las papas y el eneldo.',
        'Cubra las papas con agua fría con sal, hierva y cocine hasta que un tenedor entre fácil, de 12 a 15 minutos.',
        'Escúrralas y regréselas a la olla caliente con la mantequilla, la sal y la pimienta.',
        'Mezcle el eneldo y sirva.',
      ],
      tip: 'El eneldo pierde sabor rápido con el calor. Agréguelo fuera del fuego.',
    },
  },

  oregano: {
    en: {
      title: 'Oregano roasted vegetables',
      minutes: 35,
      ingredients: [
        '1 zucchini, in chunks',
        '1 bell pepper, in strips',
        '1 onion, in wedges',
        '2 tablespoons oil',
        '1 tablespoon fresh oregano leaves, chopped',
        'Salt and pepper',
      ],
      steps: [
        'Heat the oven to 425°F. Wash the vegetables and the oregano.',
        'Toss the vegetables with the oil, salt, pepper, and half the oregano on a baking sheet.',
        'Roast for 25 to 30 minutes, turning once, until browned at the edges.',
        'Sprinkle on the rest of the oregano before serving.',
      ],
      tip: 'Spread them out. Crowded vegetables steam instead of browning.',
    },
    es: {
      title: 'Verduras al horno con orégano',
      minutes: 35,
      ingredients: [
        '1 calabacita en trozos',
        '1 pimiento en tiras',
        '1 cebolla en gajos',
        '2 cucharadas de aceite',
        '1 cucharada de hojas de orégano fresco picadas',
        'Sal y pimienta',
      ],
      steps: [
        'Caliente el horno a 220 °C (425 °F). Lave las verduras y el orégano.',
        'Mezcle las verduras con el aceite, la sal, la pimienta y la mitad del orégano en una charola.',
        'Hornee de 25 a 30 minutos, volteándolas una vez, hasta que se doren las orillas.',
        'Espolvoree el resto del orégano antes de servir.',
      ],
      tip: 'Extiéndalas bien. Si están amontonadas, se cuecen al vapor en vez de dorarse.',
    },
  },
};

/**
 * Kitchen recipes for the chosen crops: one per herb, at most `count`, and
 * within `maxMinutes` when any fit. If none fit the time, it shows what we
 * have rather than nothing; every card states its own minutes, so the reader
 * can see it runs over.
 */
export function kitchenRecipes(
  herbs: readonly CropId[],
  locale: Locale,
  maxMinutes: number,
  count: number,
): Recipe[] {
  const all = herbs.map((id) => ({ ...KITCHEN[id][locale], herbs: [id] }));
  const fitting = all.filter((r) => r.minutes <= maxMinutes);
  return (fitting.length > 0 ? fitting : all).slice(0, count);
}
