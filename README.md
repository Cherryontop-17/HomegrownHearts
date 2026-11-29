# Homegrown Hearts

**Fresh herbs from a small garden in Union County, North Carolina, packed into free bundles for pregnant and postpartum mothers and handed out through a partner clinic.**

This repository is our website: [homegrownhearts.org](https://homegrownhearts.org), in English and Spanish.

---

## What we actually do

We're two high school students. On August 12, 2026 we planted five herbs and two leafy greens (basil, kale, peppermint, cilantro, spinach, dill and oregano), all on the same day, in pots at home. On **November 4, 2026**, we delivered our first **11 bundles** to the HELP Pregnancy Center in Monroe, and the clinic passed them on to 11 mothers.

The clinic decides who receives a bundle. We never hand food to families directly. We think that's the right arrangement: we grow and pack the herbs, and the clinic, which actually knows the families, does the rest.

Homegrown Hearts is a **student-led initiative**. We accept donated supplies only (seeds, seedlings, hand tools, clean paper bags) and never money. Donations are not tax-deductible. We say this up front because a project run by students should never be vague about what it is.

## Why there's a website at all

Most of the people who need to trust us have never met us: clinic staff reading an email from two fifteen-year-olds, neighbors deciding whether to donate a bag of potting soil, and, eventually, the mothers who scan a tag on their bag. The site's job is to answer, quickly and honestly, _what is this, is it real, and is it safe?_

A few principles shaped almost every decision:

- **We describe the food, never its effects.** Neither of us is a clinician, so the site makes no health or nutrition claims, not even true ones with a citation attached. A linter in CI ([`scripts/check-compliance.mjs`](scripts/check-compliance.mjs)) enforces this in both languages, and [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md) explains the reasoning.
- **Numbers are real or they're zero.** The impact figures come from a single config file and only change when something has actually happened.
- **Bilingual from the start.** Many of the families our partner clinic serves speak Spanish, so every page exists in both languages, and the build fails if a Spanish translation is missing.
- **Mobile first.** Most visitors arrive on a phone. Every component is tested down to a 320px-wide screen.

## Recipe AI

The newest part of the site is [**Recipe AI**](https://homegrownhearts.org/recipe-ai/): tick the herbs in your bag and get a few simple ways to cook them. It exists because an herb nobody in the house has cooked before usually ends up wilting in the fridge.

We designed it with some deliberate constraints:

- **No sign-in and no account.** Anyone with the bag can use it.
- **Type anything, send only food.** You tick the herbs we grow, type what else you have at home, and set exactly how many minutes you have and how many recipes you want. The "what else" box is a type-ahead over about 125 common foods in English and Spanish, so it feels like typing but only real ingredients ever reach the server. That keeps personal information out of the AI entirely and means nobody can turn our API key into a free chatbot. Repeated requests are cached, which is a big part of why it runs on the free tier of the Gemini API at no cost to us or to anyone using it.
- **A second check after the AI answers.** The prompt rules out health claims, herbal remedies, raw or undercooked animal foods, unpasteurized products and alcohol. A separate guard ([`src/server/recipe/guard.ts`](src/server/recipe/guard.ts)) then re-checks every recipe and drops any that slip through.
- **It never breaks.** If the AI is unavailable, the tool falls back to recipes we wrote ourselves and labels them honestly as ours.

Eventually, a QR tag on each bag will open the page with that day's herbs already selected (`/recipe-ai/?herbs=basil,kale`).

## Built with

|               |                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework     | [Astro 7](https://astro.build), mostly static pages, plus one server route for Recipe AI                                                                           |
| Styling       | Tailwind CSS 4 and hand-written component CSS; Fraunces and Inter, self-hosted                                                                                     |
| Hosting       | Cloudflare Workers (static assets, KV and rate limiting, all on the free plan)                                                                                     |
| AI            | Google Gemini API (free tier), called only from the server                                                                                                         |
| Quality gates | Type checking, Prettier, the compliance linter, color contrast, axe accessibility audits, overflow checks at five screen widths, and a CSP check in a real browser |

## Running it locally

You'll need Node.js 22.12 or newer.

```sh
npm install
npm run dev          # http://localhost:4321
```

To try Recipe AI with real AI answers, copy `.dev.vars.example` to `.dev.vars` and add a free key from [Google AI Studio](https://aistudio.google.com/apikey). Without a key, the tool still works and serves our hand-written recipes. `.dev.vars` is gitignored; please never commit a key.

Other useful commands:

```sh
npm run build              # production build into dist/
npm run check              # type check
npm run check:compliance   # the no-health-claims / legal-status linter
npm run check:all          # everything CI runs
```

## Where things live

```text
src/
├── content/pages/{en,es}/   All page copy, as YAML. Edit words here, not in components.
├── content/updates/         Distribution updates shown on the impact section
├── content/recipes/         Our hand-written fallback recipes, in both languages
├── components/              Astro components (HomePage, RecipeTool, ShuffleCards, …)
├── pages/api/recipes.ts     The Recipe AI endpoint, the only server-rendered route
├── server/recipe/           Prompt, Gemini client, and the output guard
├── config.ts                Contacts, impact numbers, partner details, in one place
└── crops.ts                 What we grow and how long each crop takes
docs/                        Brief, compliance rules, sources, photo and form specs
```

If you only want to change some wording, you almost certainly want `src/content/pages/`.

## Who we are

- **Charishya Yarram**, Operations & Technology
- **Kreeshma Vasikarla**, Mission & Medical

We'd love to hear from clinics, volunteers, and anyone with spare seedlings: **homegrownhearts34@gmail.com**, or see the [contact page](https://homegrownhearts.org/contact/).
