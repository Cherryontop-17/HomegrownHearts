/**
 * POST /api/recipes/ — the Recipe AI endpoint.
 *
 * The only server-rendered route on the site. Everything else is static.
 *
 * No sign-in, by design: the tool is behind a QR tag on a free bag of produce,
 * and an account wall would stop nearly everyone. What keeps it free to run
 * without accounts is the shape of the input (see src/server/recipe/types.ts):
 *
 *   request -> validate against the crop allowlist -> rate limit per IP
 *           -> cache hit?  serve it (no Gemini call)
 *           -> Gemini -> guard every recipe -> cache -> serve
 *           -> any failure: serve the kitchen set (not cached, so a quota
 *              reset is picked up on the next request)
 *
 * The reader never sees an error for a Gemini problem. They see recipes, and
 * the response says honestly whether they came from the AI or our own notes.
 */

import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

import { cacheKey, parseRequest, type RecipeResponse } from '../../server/recipe/types';
import { generateWithFallback } from '../../server/recipe/gemini';
import { checkRecipe } from '../../server/recipe/guard';
import { kitchenRecipes } from '../../content/recipes/fallback';

export const prerender = false;

/** A generated answer stays cached this long. Long, because the inputs never change. */
const CACHE_TTL_SECONDS = 60 * 60 * 24 * 30;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // Same-origin only. Stops another site embedding our tool and spending our quota.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ error: 'forbidden' }, 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const req = parseRequest(body);
  if (!req) return json({ error: 'bad_request' }, 400);

  const ip = request.headers.get('cf-connecting-ip') ?? clientAddress ?? 'unknown';
  if (env.RECIPE_LIMITER) {
    const { success } = await env.RECIPE_LIMITER.limit({ key: ip });
    if (!success) return json({ error: 'rate_limited' }, 429);
  }

  const key = cacheKey(req);
  const cached = await env.RECIPE_CACHE?.get<RecipeResponse>(key, 'json');
  if (cached) return json(cached);

  const quick = req.time === 'quick';
  const result = await generateWithFallback(req, env.GEMINI_API_KEY, env.GEMINI_MODEL || undefined);

  if (result.ok && result.recipes) {
    const recipes = result.recipes
      .map((r) => checkRecipe(r, req.herbs, quick ? 20 : 60))
      .filter((r) => r !== null)
      .slice(0, 3);

    if (recipes.length > 0) {
      const response: RecipeResponse = { recipes, source: 'ai' };
      await env.RECIPE_CACHE?.put(key, JSON.stringify(response), {
        expirationTtl: CACHE_TTL_SECONDS,
      });
      return json(response);
    }
  }
  const reason = result.ok ? 'every AI recipe failed the guard' : (result.reason ?? 'unknown');
  console.warn('[recipes] serving kitchen set:', reason);

  const fallback: RecipeResponse = {
    recipes: kitchenRecipes(req.herbs, req.locale, quick),
    source: 'kitchen',
  };
  const res = json(fallback);
  // Local dev only: why the AI was skipped, visible in the browser's network tab.
  if (import.meta.env.DEV) res.headers.set('x-recipe-fallback', reason.slice(0, 300));
  return res;
};

/** Anything but POST. */
export const ALL: APIRoute = () => json({ error: 'method_not_allowed' }, 405);
