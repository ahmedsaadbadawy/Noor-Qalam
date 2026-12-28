# Noor & Qalam — Project Guide for AI Agents & Developers

## 1. Project Concept

**Noor & Qalam (`نور وقلم`)** is a bilingual (**Arabic RTL** / **English LTR**) web portal featuring **22 interactive experiences**—19 games (12 of which are also tagged as **Action Games**), the Khilafa Golden Age chronicle, and 2 Arabic calligraphy learning & design studios—inspired by Islamic Golden Age science, navigation, architecture, and calligraphy.

- **Audience**: Arabic and English learners, kids, and casual players.
- **Core Stack**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@import "tailwindcss";`).
- **Persistence**: Client-side **`localStorage` only**. There is no backend, database, auth, or AI API required.
- **Routing**: History API SPA routing with clean paths (e.g. `/desert-run`) managed in `src/context/AppContext.tsx` and rendered in `src/App.tsx` (routes are code-split with `React.lazy`). Legacy `/#/...` links redirect automatically. Each route has a static HTML shell generated at build time for SEO and social previews.

---

## 2. Architecture Overview

```text
index.html
  └─ src/main.tsx
       └─ src/App.tsx (switch router by AppContext route)
            ├─ src/context/AppContext.tsx  (lang, sound, globalXp, route, shared progress)
            ├─ src/components/
            │    ├─ Icon.tsx               (Lucide-backed icon map — verify names before use!)
            │    ├─ IslamicFactPopup.tsx   (useIslamicFactPopup hook & modal)
            │    └─ ProgressModal.tsx      (backup/export/reset local data)
            ├─ src/pages/                  (PortalHub + game/studio pages)
            ├─ src/data/                   (bundled content datasets + hubCards.ts — read counts via script!)
            ├─ src/seo/                    (routes.ts metadata source of truth + applyMeta.ts client updates)
            └─ src/utils/                  (sound.ts, responsiveImages.ts + pure, unit-tested game logic helpers)
public/optimized/                      (generated responsive WebP variants for hub cards + hero)
scripts/generate-seo.ts                (post-build: route HTML shells, sitemap.xml, robots.txt)
scripts/optimize-images.py             (regenerates public/optimized/ WebP variants with Pillow)
```

---

## 3. Complete Catalog & Verified Data Counts

| Experience | Route | Category | Action Tag | Notes & Verified Counts |
|---|---|---|---|---|
| **Desert Run** (`عدّاء الصحراء`) | `/desert-run` | Game | Yes | Endless runner, 3 biomes, double jump, custom speed; fair spacing via `src/utils/desertSpacing.ts` |
| **Rahmani** (`رحّماني`) | `/rahmani` | Game | Yes | **16 voyages**, **6 upgrades**, single-use obstacles/ports, steeper water/stamina drain, **Open World Ocean** (6 ports) after Voyage 16 |
| **Lantern Quest** (`مغامرة الفانوس`) | `/lantern-quest` | Game | Yes | 20 platformer stages, animated hero, **Open World** (5 shrines) after Stage 20 |
| **Sky Glider** (`محلّق النجوم`) | `/sky-glider` | Game | Yes | 15 flight stages, Golden Crescent Sky-Skiff, **Open World** (6 beacons) after Stage 15 |
| **Oasis Bouncer** (`وثبة الجوهرة`) | `/oasis-bouncer` | Game | Yes | 15 action stages, Astrolabe Orb slam, **Open World** (6 beacons) after Stage 15 |
| **Sand Skimmer** (`متزلّج الكثبان`) | `/sand-skimmer` | Game | Yes | 12 dune-sled stages, dash smash, **Open World** (6 towers) after Stage 12 |
| **Pearl Diver** (`غوّاص اللؤلؤ`) | `/pearl-diver` | Game | Yes | 12 underwater stages, sonar pulse, **Open World** (6 shrines) after Stage 12 |
| **Orbital Tether Hunter** (`صيّاد الخطاف المداري`) | `/orbital-tether` | Game | Yes | 20 stages across 4 chapters, 4 bosses, pendulum rope physics & slingshot throws, **Open World** (6 landmarks) after Stage 20 (`src/utils/orbitalTetherRules.ts`) |
| **Oasis Guardians** (`حراس الواحة`) | `/oasis-guardians` | Game | Yes | 3-front tactical campaign (Baghdad, Samarkand, Sahara), 6×6 grid, 3 fortresses, raids & moral choices (`src/utils/oasisGuardiansRules.ts`) |
| **Dawn Bee: Orchard Loop** (`نحلة الفجر: تطويق البستان`) | `/dawn-bee` | Game | Yes | 20 loop-tracing stages across 4 chapters, 4 Storm Bosses (5/10/15/20), **Open World** (6-sanctuary orchard) after Stage 20 (`src/utils/dawnBeeRules.ts`) |
| **Sunshield Mirror** (`حامل الدرع العاكس`) | `/sunshield-mirror` | Game | Yes | 20 optical reflection valleys across 4 chapters, 4 Eclipse Bosses (5/10/15/20), **Open World** (6 pillars) after Stage 20 (`src/utils/sunshieldMirrorRules.ts`) |
| **Village Guardian** (`حارس القرية`) | `/scroll-guardian` | Game | Yes | 360° astrolabe beam village defense, triple-beam/haste/mana/heal relics |
| **Noor Light** (`نور الضياء`) | `/noor-light` | Game | No | **60 optical mirror chambers** (`src/data/noorLightData.ts`) |
| **Noor Words** (`كلمات النور`) | `/noor-words` | Game | No | **80 word-search levels**, **24 medallions** (`src/data/noorWordsData.ts`) |
| **Al-Mizan** (`الميزان`) | `/al-mizan` | Game | No | **32 timeline chapters**, **62 scholar entries** (`src/data/alMizanData.ts`) |
| **Zellige Mosaic** (`فسيفساء الزليج`) | `/mosaic-tiles` | Game | No | 24 ceramic tile-flow levels (4×4 to 6×6) |
| **Star Quiz** (`تحدي النجوم`) | `/astrolabe-quiz` | Game | No | 12 stages, 60 bilingual trivia questions |
| **Oasis Memory** (`ذاكرة الواحة`) | `/oasis-memory` | Game | No | 15 levels, 4 themed decks, inline SVG card art |
| **Caravan Match** (`دروب القافلة`) | `/caravan-match` | Game | No | 20 Match-3 levels + **Open Play mode** (`∞` moves, XP every 2,000 pts) unlocked on completing Level 20 |
| **Khilafa & Golden Age Chronicle** (`سجل الخلافة والعصور الذهبية`) | `/khilafa` | Studio | No | 6 branches, 20 chapters, 122 comic panels, verified speeches, and Sheikh al-Shaarawi’s science lab (`src/data/khilafaData.ts`) |
| **Qalam Studio** (`استوديو قلم`) | `/qalam-studio` | Studio | No | Arabic calligraphy poster composer with layers & PNG export |
| **Qalam Learn & Trace** (`تعلّم وتتبّع قلم`) | `/qalam-learn` | Studio | No | 28 Arabic letter guides + 45° reed-nib tracing lab (`/qalam-trace` supported) |

**Shared Islamic Knowledge Popups (`src/data/islamicFacts.ts`)**
- **80 total unique facts** (including **22 facts focused on the benefits & importance of Salah**), interleaved between the 5 Pillars of Islam and the 4 Rightly Guided Caliphs.
- Every popup displays **one concise fact**.
- Wired into all games **except** `AlMizan` and `AstrolabeQuiz` (which already carry rich educational content).

**Hub Library Filter Tabs (`src/pages/PortalHub.tsx`)**
- `all` → All (22)
- `games` → Games (19)
- `action` → Action Games (12) — overlapping filter using `isAction: true` on `HubCard` (those 12 games appear in **both** Games and Action Games)
- `studio` → Learning & Studio (7) — the 3 `category: 'studio'` cards plus 4 games marked `inStudio: true`
- Counts are computed dynamically from `HUB_CARDS`.

---

## 4. `localStorage` Keys

Keep keys versioned and always wrap reads/writes in `try / catch`:

- `noor_islamic_fact_idx_v1` — rotation cursor for `getNextIslamicFact()`
- `noor_light_progress_v2` — Noor Light progress
- `noor_astrolabe_progress_v1` — Star Quiz progress
- `noor_caravan_progress_v1` — Caravan Match stars, best scores, `openPlayUnlocked`, `openPlayBest`, `openPlayGems`
- `noor_memory_progress_v1` — Oasis Memory progress
- `noor_mosaic_progress_v1` — Zellige Mosaic progress
- `noor_rahmani_openworld_v1` — Rahmani Open World unlock & visited ports
- `noor_lantern_quest_v1` — Lantern Quest progress & Open World state
- `noor_sky_glider_v1` — Sky Glider progress & Open World state
- `noor_oasis_bouncer_v1` — Oasis Bouncer progress & Open World state
- `noor_sand_skimmer_v1` — Sand Skimmer progress & Open World state
- `noor_pearl_diver_v1` — Pearl Diver progress & Open World state
- `noor_orbital_tether_progress_v2` — Orbital Tether Hunter progress & Open World state
- `noor_dawn_bee_progress_v2` — Dawn Bee: Orchard Loop progress & Open World state
- `noor_sunshield_mirror_progress_v2` — Sunshield Mirror progress & Open World state
- `oasis_guardians_progress` — Oasis Guardians campaign progress
- Additional shared keys (`globalXp`, `desertBest`, `alMizanProgress`, `rahmaniProgress`, `noorWordsProgress`) live in `src/context/AppContext.tsx`.

---

## 5. Conventions & Critical Gotchas

1. **Never call `setState` on another component inside a `setState(prev => ...)` updater.**
   - Example: Do **not** call `updateRahmaniProgress()`, `addXp()`, or `setModal()` inside `setGold(prev => ...)` or `setHull(prev => ...)`.
   - Instead, mirror mutable game vitals in a `useRef` (e.g. `simRef.current` or `progressRef.current`), compute the next value outside any updater, update both ref and state, and then fire callbacks (`addXp`, `setModal`, `saveProgress`).
2. **Use typographic apostrophes (`’`) or escape quotes inside single-quoted strings in `src/data/*.ts`.**
   - Unescaped `'` inside `factEn: '... dome's ...'` breaks both `tsc --noEmit` and Vite builds.
3. **Always verify icon names in `src/components/Icon.tsx`.**
   - `Icon` maps specific string union keys to Lucide icons. Using an unmapped name causes a TypeScript error or blank icon.
4. **RTL / LTR discipline.**
   - Wrap directional pads, match-3 grids, and mixed numeric badges like `0/2,000 (+100 XP)` with `dir="ltr"`.
   - Use logical Tailwind properties (`start-`, `end-`, `ms-`, `me-`, `border-s`, `border-e`) for navigation drawers and headers.
   - Use `inset-x-0 flex justify-center` for floating banners inside canvases instead of `-translate-x-1/2` centering tricks that can clip in RTL.
5. **Avoid reading huge `src/data/*.ts` files in full during agent sessions.**
   - Use `npx --yes tsx -e "..."` scripts to inspect counts, check duplicate IDs, or validate bounds without burning context tokens.
6. **Decouple pure game rules for unit testing.**
   - Put reusable math/balance rules in `src/utils/<game>Rules.ts` with matching `src/utils/<game>Rules.test.ts` using `node:test`.
   - Existing tested helpers (`src/utils/*.test.ts`, 50 tests): `alMizanRules`, `caravanRules`, `dawnBeeRules`, `desertSpacing`, `factDeck`, `khilafaRules`, `mobileControls`, `oasisGuardiansRules`, `orbitalTetherRules`, `rahmaniRules`, `sandSkimmerRules`, `sunshieldMirrorRules`.
7. **Card artwork.**
   - Local generated images live under `src/assets/images/`. Note that some older cards use external `lh3.googleusercontent.com` URLs that fall back gracefully to gradient + icon placeholders if unavailable; `oasis-memory` uses inline SVG art (`OasisMemoryArt`).
   - Hub cards and the hero render through `<picture>` with responsive WebP variants from `public/optimized/<stem>-<width>.webp` (widths in `src/utils/responsiveImages.ts`) and the original JPEG as fallback. The original JPEGs stay untouched for social share images (`ROUTE_SEO.image`).
   - After adding or replacing any `/src/assets/images/*.jpg` used by `HUB_CARDS` or the hero, regenerate the variants with `python scripts/optimize-images.py` (requires Pillow). `scripts/generate-seo.ts` fails the build if any referenced WebP variant is missing. External image URLs bypass the WebP pipeline automatically.
8. **Avoid `window.alert` / `window.open`.** Always use in-app modals.

---

## 6. How to Add a New Game (Checklist)

1. **Create pure logic + unit tests** (recommended):
   - Add `src/utils/<game>Rules.ts` and `src/utils/<game>Rules.test.ts`.
2. **Create the game page**:
   - Add `src/pages/<GameName>.tsx` (defaulting to bilingual Arabic/English via `const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp()`).
   - Store progress in `localStorage` under `noor_<game_slug>_v1`.
   - Wire `const { triggerFact, factModal } = useIslamicFactPopup(lang);` after stage completions and render `{factModal}` at the bottom of the page.
   - If the game has levels, consider unlocking an **Open World** or **Open Play** mode automatically upon beating the final level (matching Rahmani, Lantern Quest, Sky Glider, Oasis Bouncer, Sand Skimmer, Pearl Diver, Orbital Tether, Dawn Bee, Sunshield Mirror, and Caravan Match).
   - Play audio cues via `playSound('click' | 'coin' | 'match' | 'hit' | 'chime' | 'success' | 'error')`.
3. **Register the route**:
   - Add `'/<game-slug>'` to `RoutePath` and the valid routes array in `src/context/AppContext.tsx`.
   - Add `case '/<game-slug>': return <GameName />;` in `src/App.tsx`.
4. **Add the hub card**:
   - Add an entry to `HUB_CARDS` in `src/data/hubCards.ts` with `category: 'games'` (or `'studio'`).
   - Set `isAction: true` if it belongs in **Action Games** (it will automatically stay inside **Games** too).
   - Add the matching entry (via `cardSeo('<id>')`) to `ROUTE_SEO` in `src/seo/routes.ts` — TypeScript enforces every `RoutePath` has metadata, and the build generates its static HTML shell and sitemap entry automatically.
   - If the card/title-screen artwork is new or changed, save the JPEG under `src/assets/images/`, run `python scripts/optimize-images.py`, and keep `public/optimized/` in sync. Game title screens should render the cover via `<picture>` with `optimizedWebpSrcSet(COVER_ART, CARD_OPTIMIZED_WIDTHS)`, `sizes="100vw"`, `loading="eager"`, `fetchPriority="high"`, and explicit `width`/`height`.
   - Filter tab counts update automatically.
5. **Verify before finishing**:
   - Unit tests: `npx --yes tsx --test src/utils/*.test.ts`
   - Type-check: `pnpm run lint` (`tsc --noEmit`)
   - Production build: `pnpm run build`
   - Browser smoke test on the new route confirming **0 console errors and 0 warnings**, plus the direct-link shell, canonical, WebP cover/preload, and sitemap entry.

---

## 7. How to Add New Stages or Islamic Facts

- **Adding Stages (`src/data/*.ts`)**:
  - Keep `id` values strictly unique and monotonic.
  - Game pages read `.length` dynamically, so appending new levels works automatically without editing game logic.
  - Validate with a quick `tsx -e` script (unique IDs, grid bounds for word search, required fields).
  - Run `npm run lint` and `npm run build` to catch any unescaped quotes or schema mismatches immediately.
- **Adding Islamic Facts (`src/data/islamicFacts.ts`)**:
  - Append or interleave objects matching `IslamicFact` (`id`, `category: 'pillar' | 'caliph'`, `badgeAr`, `badgeEn`, `topicAr`, `topicEn`, `factAr`, `factEn`, `icon`).
  - Keep **one concise fact per entry** and verify `icon` exists in `src/components/Icon.tsx`.

---

## 8. Useful Commands

```bash
pnpm run lint                                 # Run TypeScript check (tsc --noEmit)
pnpm run build                                # Vite build + SEO shells, sitemap.xml, robots.txt
npx --yes tsx --test src/utils/*.test.ts      # Run pure game logic unit tests
python scripts/optimize-images.py             # Regenerate responsive WebP variants (needs Pillow)
```

---

## 9. Deploying to Vercel

The app is a fully static Vite SPA, so it needs **no backend**. `vercel.json` and `pnpm-lock.yaml` are committed, so Vercel builds it with zero dashboard configuration:

- **Framework preset:** Vite
- **Install command:** `pnpm install --frozen-lockfile`
- **Build command:** `pnpm run build` (runs `vite build`, then `tsx scripts/generate-seo.ts`)
- **Output directory:** `dist`
- **Node.js:** `22.x` (pinned via `engines.node` in `package.json`)
- **Rewrites:** `cleanUrls: true` serves the per-route `.html` shells at clean paths (e.g. `/desert-run` → `dist/desert-run.html`); `trailingSlash: false`; unmatched paths rewrite to `/` (the SPA entry)

The build copies `src/assets/` into `dist/src/assets/` (see `vite.config.ts`) because the pages reference images by root-relative URLs like `/src/assets/images/...`. Those files ship with the static output.

### Site URL for SEO files

Canonical links, Open Graph URLs, `sitemap.xml`, and `robots.txt` need an absolute production URL. `scripts/generate-seo.ts` resolves it in this order:

1. `SITE_URL` environment variable (set it in Vercel Project Settings → Environment Variables when you use a custom domain).
2. `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel injects automatically for the production deployment.
3. Fallback `https://noor-qalam.vercel.app`.

No environment variables are required for the first deploy — Vercel's production URL is picked up automatically. After adding a custom domain, set `SITE_URL=https://your-domain.com` and redeploy so canonical/sitemap URLs match.

---

## 10. SEO & Search Engine Setup

- **Metadata source of truth:** `src/seo/routes.ts` (`ROUTE_SEO`) defines title, description, share image, `noindex`, and breadcrumb parent for every route. Arabic + English titles/descriptions are generated for each page.
- **Static HTML shells:** `scripts/generate-seo.ts` runs after `vite build` and writes each route's shell as `dist/<route>.html` (served at `/route` by Vercel `cleanUrls`) and `dist/<route>/index.html` (generic static-host directory index), using the same hashed Vite JS/CSS tags. Every shell gets a per-route `<title>`, description, canonical, Open Graph/Twitter tags (including `og:image:width`/`height`/`alt` and `twitter:image:alt`), JSON-LD (`WebSite` + `ItemList` on home; `WebPage` + `WebApplication` + `VideoGame` + `BreadcrumbList` on games; `WebApplication` on studios; `WebPage` + `BreadcrumbList` on content pages), and a `<noscript>` fallback with crawlable links to every indexable route. Home preloads the responsive WebP hero (`imagesizes` matches `HERO_IMAGE_SIZES`); game/studio shells with a local JPEG cover preload their responsive WebP cover at `imagesizes="100vw"` (480/768/1200) — on the Dawn Bee, Orbital Tether, and Sunshield Mirror title screens this matches their `<picture>`. (Oasis Memory uses inline SVG and the default banner, so its shell has no cover preload.) The base head (including the Google Search Console `google-site-verification` meta tag) is copied into all shells.
- **Client-side updates:** `src/seo/applyMeta.ts` keeps `document.title`, description, canonical, and social tags in sync when navigating or toggling Arabic/English.
- **Crawler files:** `dist/robots.txt` and `dist/sitemap.xml` (28 indexable URLs; utility leaderboards are `noindex, follow` and excluded from the sitemap).
- **Social assets:** `public/og-image.jpg` (1200×630 default banner, sourced from `scripts/og-image.html` via headless Chrome), `public/favicon.svg`, and `public/apple-touch-icon.png` (180×180). Game/studio shells use their own cover art as `og:image`.
- **Performance:** routes are lazy-loaded in `src/App.tsx`; hub cards, the hero, and the Dawn Bee / Orbital Tether / Sunshield Mirror title screens use responsive WebP `<picture>` sources (`src/utils/responsiveImages.ts`, generated by `scripts/optimize-images.py`) with JPEG fallback; below-the-fold images use `loading="lazy" decoding="async"`, LCP cover/hero images use `fetchPriority="high"` and are preloaded on home and game/studio title screens; offscreen hub cards use `content-visibility: auto`; the mobile drawer mounts only while open to keep initial DOM/layout small.
- **Google Search Console verification:** the URL-prefix property `https://noor-qalam.vercel.app/` uses the HTML tag method; the `<meta name="google-site-verification" ...>` tag lives in `index.html` and is preserved in every generated route shell.

### After deploying

1. Add the production URL as a property in [Google Search Console](https://search.google.com/search-console) (URL-prefix + HTML tag is already prepared in the head; domain property via DNS also works) and [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Submit `https://<your-domain>/sitemap.xml` in both consoles.
3. Validate rich results with Google's Rich Results Test and preview social cards with Facebook Sharing Debugger / X Card Validator.
4. When adding a new page route, register it in `AppContext.tsx`/`App.tsx`, add its hub card to `src/data/hubCards.ts`, and add metadata to `ROUTE_SEO` in `src/seo/routes.ts` — the sitemap and static shell update on the next build automatically. Regenerate WebP variants with `python scripts/optimize-images.py` if the artwork is new.

### Option A — Git integration (recommended)

1. Push the repository — including `pnpm-lock.yaml` and `vercel.json` — to GitHub, GitLab, or Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new). Vercel detects pnpm from `pnpm-lock.yaml` and applies `vercel.json` automatically.
3. Every push to the production branch redeploys the site.

### Option B — Vercel CLI

```bash
pnpm dlx vercel           # preview deployment
pnpm dlx vercel --prod    # production deployment
```

Do not commit `.env*` files or the `.vercel/` project link directory (both are gitignored).
