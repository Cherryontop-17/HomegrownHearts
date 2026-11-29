/**
 * Types for the Worker bindings the Recipe AI endpoint reads.
 *
 * Hand-written rather than `npm run generate-types`, which emits ~650 KB of
 * runtime types for a project that uses four bindings. Kept structural and
 * minimal on purpose; extend it when a new binding is added to wrangler.jsonc.
 *
 * Everything is optional, because the endpoint degrades rather than crashes:
 * no key or no KV means kitchen recipes, no limiter means no rate limit.
 */

declare module 'cloudflare:workers' {
  interface RecipeKV {
    get<T>(key: string, type: 'json'): Promise<T | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  }

  interface RecipeRateLimit {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  }

  export const env: {
    GEMINI_API_KEY?: string;
    GEMINI_MODEL?: string;
    RECIPE_CACHE?: RecipeKV;
    RECIPE_LIMITER?: RecipeRateLimit;
  };
}
