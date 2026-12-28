# SEO Upgrade — Implementation Report

**Project:** Noor & Qalam (`D:\Front-End\My_Projects\Noor-Qalam`)
**Date:** 2026-12-28
**Status:** Deployed to production at `https://noor-qalam.vercel.app` (latest deployment `dpl_AZFswSKcwuVEL29E4KUFnteton9n`, 2026-12-28). The Google Search Console verification meta, JSON-LD/game metadata upgrades, WebP preloads, and Lighthouse performance/accessibility fixes—including the Dawn Bee, Orbital Tether, and Sunshield Mirror pages—are live and verified.

---

## 1. Summary

The Vite/React SPA was upgraded for search engines and social sharing while remaining deployable on Vercel:

- Clean path URLs (`/desert-run`) replace hash URLs (`/#/desert-run`), with legacy hash links redirected automatically.
- Every route now has a pre-rendered static HTML shell with unique bilingual metadata, canonical URL, Open Graph/Twitter tags, JSON-LD structured data, and a `<noscript>` fallback with crawlable links.
- `robots.txt` and `sitemap.xml` are generated at build time.
- Custom favicon, Apple touch icon, and a 1200×630 branded Open Graph banner were added.
- Routes are code-split with `React.lazy` + `Suspense`; below-the-fold images lazy-load and hero/LCP images use high fetch priority.
- The homepage metadata and copy now reflect the actual catalog size (22 experiences).
- Google Search Console verification meta tag (`google-site-verification`) was added to the base head and is copied into all 30 route shells.
- All 22 experiences—including the latest games Dawn Bee (`/dawn-bee`), Orbital Tether (`/orbital-tether`), Sunshield Mirror (`/sunshield-mirror`), Oasis Guardians (`/oasis-guardians`), and the Khilafa chronicle (`/khilafa`)—are registered in the hub, `ROUTE_SEO`, sitemap, and WebP pipeline; game shells emit `VideoGame` JSON-LD with per-route OG dimensions/alts and responsive cover preloads.
- Lighthouse remediation: responsive WebP variants for all 22 hub/hero images (originals kept as JPEG fallbacks/`og:image`), `<picture>` srcset with responsive preloads on home and game/studio shells, `content-visibility` on offscreen hub cards, on-demand mobile drawer mounting, and a darker `--color-light-outline` token for WCAG AA contrast.

---

## 2. Routing Changes

### Clean URLs
- **`src/context/AppContext.tsx`**
  - Replaced hash parsing with History API routing based on `window.location.pathname` + `window.location.search`.
  - `navigate()` uses `history.pushState`; `popstate` updates route state.
  - Trailing slashes are normalized.
  - Unknown paths fall back to the hub (`/`).

### Legacy hash redirects
- `/#/desert-run?x=1` → `/desert-run?x=1` using `history.replaceState` on initial load, preserving query parameters.
- **`src/components/ErrorBoundary.tsx`**: home recovery now uses `window.location.assign('/')` instead of setting `window.location.hash`.

### Real links
- **`src/pages/PortalHub.tsx`**
  - Hub cards, brand, center navigation, hero CTA, and mobile menu items are real `<a href>` elements.
  - SPA click interception preserves sound effects and navigation; modified clicks (Ctrl/Cmd/Shift/middle-click) open normally.
  - Shared click handler avoids duplicated logic.

---

## 3. SEO Metadata & Static HTML Shells

### Source of truth
- **`src/seo/routes.ts`**
  - `ROUTE_SEO` covers all 30 routes (`Record<RoutePath, RouteSeo>` so TypeScript enforces completeness).
  - Game and studio entries are derived from `HUB_CARDS` via `cardSeo(id)` (single source of truth for title, description, and cover image); content/utility routes are defined explicitly.
  - Per-route fields: Arabic/English titles and descriptions, short names, share image, `noindex` flag, breadcrumb parent, page kind (`home`, `game`, `studio`, `content`, `utility`).
  - Site names: `نور وقلم` / `Noor & Qalam`; default OG image `/og-image.jpg`.
  - `noindex, follow` routes: `/al-mizan/leaderboard`, `/noor-words/leaderboard` (excluded from the sitemap).
  - Content subpages (`/noor-words/gallery`, `/noor-words/levels`, `/qalam-trace`, `/al-mizan/chapters`, `/al-mizan/encyclopedia`) are indexable with their own metadata.

### Client-side updates
- **`src/seo/applyMeta.ts`**
  - Updates `document.title`, description, robots, canonical, OG/Twitter tags, and locale when navigating or toggling Arabic/English.
  - Uses the static shell's canonical origin in production; uses the current origin in dev.
  - Home `og:image:alt` / `twitter:image:alt` is `${SITE_NAME_AR} — ${SITE_NAME_EN}` (`نور وقلم — Noor & Qalam`) in both languages, matching the generated home shell instead of repeating the Arabic name twice.

### Build-time generator
- **`scripts/generate-seo.ts`** (runs after `vite build` via `package.json`: `vite build && tsx scripts/generate-seo.ts`)
  - Reads `dist/index.html`, injects per-route markup, and writes each shell as:
    - `dist/<route>.html` (served at `/route` by Vercel `cleanUrls`)
    - `dist/<route>/index.html` (directory index for other static hosts)
  - Root shell is `dist/index.html`.
  - Generated metadata per shell:
    - `<title>`, `<meta name="description">`, `<meta name="robots">`
    - `<link rel="canonical">`
    - `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:locale`, `og:locale:alternate`
    - `og:image:width` / `og:image:height` read from each route's actual share image JPEG dimensions (default banner 1200×630; game/studio covers 1376×768, e.g. the Dawn Bee, Orbital Tether, and Sunshield Mirror covers), plus `og:image:alt` and `twitter:image:alt`
    - `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
    - JSON-LD:
      - Home: `WebSite` + `ItemList` (22 experiences)
      - Game: `WebSite` + `WebPage` + `WebApplication` (typed `['WebApplication', 'VideoGame']`, `GameApplication`, free offer, `gamePlatform: 'Web Browser'`, `playMode: 'SinglePlayer'`) + `BreadcrumbList`
      - Studio: `WebSite` + `WebPage` + `WebApplication` (`EducationalApplication`, free offer) + `BreadcrumbList`
      - Content/utility: `WebSite` + `WebPage` + `BreadcrumbList`
    - `<noscript>` fallback containing the page heading/description and links to all 28 indexable routes.
    - Responsive WebP preloads:
      - Home: hero preload (`href` 768w, `imagesrcset` 480w/768w/1376w, `imagesizes` matching `HERO_IMAGE_SIZES`, `fetchpriority="high"`), matching `MediaImage`'s hero `<source>` so the preload is reused.
      - Game/studio: cover preload (`href` 768w, `imagesrcset` 480w/768w/1200w, `imagesizes="100vw"`, `fetchpriority="high"`) emitted on every game/studio shell whose share image matches the local JPEG convention; on Dawn Bee, Orbital Tether, and Sunshield Mirror it matches the title-screen `<picture>` (`CARD_OPTIMIZED_WIDTHS`).
    - The base `<head>` — including the Google Search Console `google-site-verification` meta tag — is preserved in every shell.
  - Generates:
    - `dist/sitemap.xml` — 28 indexable URLs with `<lastmod>`, `<changefreq>`, `<priority>`.
    - `dist/robots.txt` — allows all, points to `Sitemap: <siteUrl>/sitemap.xml`.
  - Verifies every configured share image (`ROUTE_SEO.image`, still `.jpg`) and every generated responsive WebP variant referenced by the hero preload / `<picture>` markup exists in `dist/`.
  - Fails fast if the `dist/index.html` markers are missing or a required image/WebP variant is absent.

### Base URL resolution
`scripts/generate-seo.ts` resolves the production URL in this order:

1. `SITE_URL` environment variable (trailing slashes stripped).
2. `VERCEL_PROJECT_PRODUCTION_URL` (protocol added if missing).
3. Fallback: `https://noor-qalam.vercel.app`.

Set `SITE_URL=https://your-domain.com` in Vercel and redeploy when a custom domain (or different production URL) is used.

---

## 4. Social & Icon Assets

| Asset | Path | Details |
| --- | --- | --- |
| Open Graph banner | `public/og-image.jpg` | 1200×630, 174 KB; emerald/gold Islamic Golden Age design with Arabic/English branding |
| Banner source | `scripts/og-image.html` | HTML source rendered with headless Chrome (Google Fonts + existing observatory artwork) |
| SVG favicon | `public/favicon.svg` | Crescent + star on emerald/gold geometric tile |
| Apple touch icon | `public/apple-touch-icon.png` | 180×180 PNG rendered from the favicon design |

- Game and studio pages use their own cover artwork as `og:image`; home/content/utility pages use `/og-image.jpg` (utility leaderboards use their parent cover art).
- **`index.html`** now references `/favicon.svg` and `/apple-touch-icon.png`, adds `theme-color`, font preconnects, the Google Search Console verification tag (`<meta name="google-site-verification" content="1oN3CnAZxxSE0SrtkEc_jWzJpw3QwYay1o-ngljYsJY" />`), and default metadata inside `<!-- SEO_START -->` / `<!-- SEO_END -->` markers with `<!-- SEO_PRELOAD -->` and `<!-- SEO_NOSCRIPT -->` placeholders.

---

## 5. Performance Improvements

### Code splitting & initial JS
- **`src/App.tsx`**
  - Every page except `PortalHub` is loaded with `React.lazy` and named-export mapping, wrapped in a single `<Suspense>` fallback.
  - `PortalHub` remains eager so the hub is the only JS chunk needed on `/`.
  - Entry JS chunk reduced from **~1,888.9 kB** to **~312 kB** (gzip ~100 kB); game pages load their own chunks on demand.

### Responsive WebP images
- **`src/utils/responsiveImages.ts`** — shared hero/card source constants, `sizes` expressions, and `optimizedWebpSrcSet()` that maps `/src/assets/images/<stem>.jpg` to `/optimized/<stem>-<width>.webp`. Widths: cards `480, 768, 1200`; hero `480, 768, 1376`.
- **`scripts/optimize-images.py`** — generates 66 WebP files for the 22 hub/hero images (21 hub card JPEGs + the hero; Oasis Memory uses inline SVG) into `public/optimized/` (quality 80, Pillow; originals untouched). Re-run after adding or changing hub/hero/title-screen artwork; `scripts/generate-seo.ts` fails the build if a referenced variant is missing.
- **`src/pages/PortalHub.tsx`** — `MediaImage` renders `<picture>` with `<source type="image/webp" srcSet sizes>` and keeps the original JPEG `<img>` as fallback. The `<img>` retains `loading`, `decoding="async"`, `fetchPriority`, `referrerPolicy`, and `onError` fallback handling. External/non-standard image URLs bypass `<picture>`.
- **Game title screens** — Dawn Bee (`DawnBee.tsx`), Orbital Tether (`OrbitalTether.tsx`), and Sunshield Mirror (`SunshieldMirror.tsx`) render their cover through `<picture>` with `CARD_OPTIMIZED_WIDTHS`, `sizes="100vw"`, `loading="eager"`, `fetchPriority="high"`, and explicit `width`/`height`. Older game screens still display their original JPEG covers.
- **`scripts/generate-seo.ts`** — home shell preloads the responsive WebP hero and game/studio shells preload their responsive WebP cover (`imagesrcset`/`imagesizes`/`href` 768w/`fetchpriority="high"`), matching each page's `<source>` so the browser reuses the preloaded candidate.
- Original JPEGs remain in `src/assets/images/` and are still used for `og:image`, JSON-LD, and non-hub pages.

### Rendering / main thread
- **`src/index.css`**
  - `.hub-card-cv { content-visibility: auto; contain-intrinsic-size: auto 420px; }` applied to hub cards — skips layout/paint for offscreen cards and defers lazy images until near the viewport (initial images loaded: 3 cards instead of 7).
  - Mobile drawer open/close uses compositor-only keyframe animations; the drawer DOM is now mounted **only while open** (see Accessibility).
- **`src/pages/PortalHub.tsx`**
  - Hero image uses `loading="eager" fetchPriority="high"`; cards use `loading="lazy" decoding="async"`.
  - Lazy initial render keeps DOM elements at ~693 (down from ~988 with the always-mounted drawer).

### Lighthouse remediation results
Fresh Lighthouse 13.6.0 mobile runs against live `https://noor-qalam.vercel.app` before the fixes vs. local `vite preview` of the final build (built from the same source deployed to production; Vercel's remote build emits platform-specific asset hashes/formatting). Latest verification runs (2026-12-28, final build):

| Metric | Live before | Local after (home) |
| --- | --- | --- |
| Performance | 69 | **86–90** |
| Accessibility | 90 | **100** |
| Best Practices | 100 | **100** |
| SEO | 100 | **100** |
| FCP | 2.5 s | ~1.5–1.6 s (observed ~0.8 s) |
| LCP | 10.4 s | ~3.4–4.2 s simulated (observed ~1.0 s) |
| TBT | 81 ms | 20–62 ms (observed near 0) |
| CLS | 0.002 | 0–0.002 |
| Speed Index | 4.4 s | ~1.8–2.4 s |
| Total payload | 8,261 KiB | **656 KiB** |
| Hero request | 1,221 KiB JPEG | **100 KiB WebP (768w)** |
| Initial image requests | 8 (~7.9 MB) | **4** (hero + 3 cards, ~326 KiB) |
| Contrast violations | 20+ (4.48:1 on 11px) | **0** |

New-game page checks (Lighthouse 13.6.0 mobile, local preview of final build):
- `/dawn-bee`: **87 / 100 / 100 / 100** (Performance / Accessibility / Best Practices / SEO), LCP 4.0 s simulated, TBT 0 ms, CLS 0.001, payload 412 KiB.

Notes:
- The remaining simulated LCP (~3.4–4.2 s) is client-rendered SPA boot/layout cost under Lighthouse's 4× CPU throttling, not image-network-bound; observed LCP is ~1.0 s locally, and hero image load duration is only ~15 ms.
- The original PDF's "513 KiB unused JS / 90 KiB unminified JS" row did not reproduce on fresh audits (41 KiB unused JS; JS minification passes), so it likely came from a stale/cached report.
- Two failed async-Google-Fonts experiments (`media="print" onload`) were reverted: they did not improve the simulated LCP score and risked FOUT; the blocking font stylesheet with `display=swap` is retained.
- Remaining out-of-scope idea not implemented: prerendering the hero HTML into the home shell for instant pre-JS paint. It would require duplicating markup/localStorage-dependent copy and risks language/progress flicker.

---

## 6. Data Refactor & Copy Updates

- **`src/data/hubCards.ts`** — extracted the 22 hub card definitions and `HubCard` interface from `PortalHub.tsx`; verified identical to the original array.
- **`src/pages/PortalHub.tsx`** — imports `HUB_CARDS` from the shared module.
- Homepage title/description and default `index.html` metadata now say **22 experiences** (replacing stale count copy).

---

## 6b. Accessibility Fixes

- **Closed mobile drawer** — previously rendered permanently with `aria-hidden="true"` while still containing focusable buttons/links. It is now conditionally mounted only when `mobileMenuOpen` is true (`role="dialog"`, `aria-modal="true"`), with a dedicated close button, backdrop click, and Escape-key handler. Closed state adds zero focusable descendants/DOM nodes; open/close motions are CSS animations honoring `prefers-reduced-motion`.
- **Card metadata contrast** — `--color-light-outline` darkened from `#6F7979` (4.48:1 on white, failing WCAG AA for 11px text) to `#5F6969` (5.66:1 on white, 4.85:1 on `#F1EDE6`). All 20 low-contrast card meta labels now pass; Lighthouse contrast violations dropped to 0.
- **`aria-expanded`** on the hamburger button already reflects `mobileMenuOpen`; verified in browser smoke tests.

---

## 7. Vercel & Project Configuration

- **`vercel.json`**
  - `cleanUrls: true`
  - `trailingSlash: false`
  - Rewrite `/(.*)` → `/` for unmatched paths (per Vercel Vite docs with `cleanUrls`, destination omits `.html`).
  - Existing security headers and immutable caching for `/assets/*` and `/src/assets/*` retained.
- **`package.json`**
  - Build script changed to `vite build && tsx scripts/generate-seo.ts`.
- **`PROJECT_GUIDE.md`**
  - Updated routing description, architecture tree, catalog and verified counts (22 experiences: 19 games, 12 action games, 7 in the Learning & Studio filter), localStorage keys, add-new-game steps (hub card + `ROUTE_SEO` + WebP variant pipeline), commands, Vercel section (`cleanUrls`, shell outputs, domain resolution), SEO & Search Engine Setup section, responsive WebP pipeline workflow, Google Search Console verification notes, and performance/accessibility notes.

---

## 8. Verification Performed

### Commands (final verification pass)
- `pnpm run lint` (`tsc --noEmit`) — **passed**.
- `pnpm run build` — **passed**.
  - Build log: `[seo] wrote 30 route HTML shells, sitemap with 28 URLs, robots.txt` (site URL `https://noor-qalam.vercel.app`).
  - Local build assets: entry JS `dist/assets/index-DCL9L_lK.js` 320,198 bytes raw (~99.0 kB gzip); CSS `dist/assets/index-DwhrXdST.css` 189,196 bytes raw (~24.9 kB gzip).
- Unit tests: `npx --yes tsx --test src/utils/*.test.ts` — **50 passed, 0 failed** across 12 test files (including `dawnBeeRules.test.ts`, `orbitalTetherRules.test.ts`, `sunshieldMirrorRules.test.ts`, `oasisGuardiansRules.test.ts`, and `khilafaRules.test.ts`; no test files were modified).
- `python scripts/optimize-images.py` — wrote **66 WebP files for 22 images** (5,669 KiB total) into `public/optimized/`.
- Dist validator (`GSC_VERIFICATION_TOKEN` set; `C:\Users\20100\.agents\skills\web-seo-lighthouse\assets\validate-dist.mjs`) — **passed**:
  `[validate-dist] shells=30 indexable=28 noindex=2 jsonLd=30 sitemapUrls=28 localFilesChecked=148` → `OK`.
- `SITE_URL` override test (with temporary `vite build`) — canonical, `og:url`, sitemap, and robots all used the override; no stale default URL remained.
- `VERCEL_PROJECT_PRODUCTION_URL` override test — protocol-less host resolved to `https://<host>`.
- `vercel.json` parsed as valid JSON.

### Dist validation (final build)
- 30 directory index shells + 29 matching flat `.html` copies (60 HTML files total including pre-existing `assets/aistudio/code_56744f36.html`).
- 30 unique titles, 30 unique canonicals, 30 valid JSON-LD blocks, 30 `<noscript>` blocks.
- All 30 shells contain the Google HTML verification meta tag (`content="1oN3CnAZxxSE0SrtkEc_jWzJpw3QwYay1o-ngljYsJY"`).
- 2 noindex routes (both leaderboards); 28 sitemap URLs exactly matching the indexable shells, including `/dawn-bee`, `/orbital-tether`, and `/sunshield-mirror`.
- All `og:image` URLs resolve to existing JPEG files in `dist`; all 66 responsive WebP variants exist in `dist/optimized/`.
- Image preloads verified on 22 shells: home hero (`href` 768w, `imagesrcset` 480w/768w/1376w, matching `HERO_IMAGE_SIZES`) + 21 game/studio cover preloads whose share image follows the local JPEG convention (`href` 768w, `imagesrcset` 480w/768w/1200w, `imagesizes="100vw"`); content/utility shells and Oasis Memory (inline SVG / default banner) have no image preload. On `/dawn-bee`, `/orbital-tether`, and `/sunshield-mirror` the preload matches the title-screen `<picture>`.
- Game shells inspected for the 3 updated games: unique Arabic title/description, canonical, `index, follow`, Google verification meta, JSON-LD `WebApplication` + `VideoGame` (`GameApplication`, `gamePlatform: "Web Browser"`, `playMode: "SinglePlayer"`), OG image 1376×768 with localized `og:image:alt` and `twitter:image:alt`, and WebP 768w cover preload.
- No leftover `SEO_PRELOAD` / `SEO_NOSCRIPT` placeholders; encoding verified (Arabic intact, no replacement characters).

### Browser smoke tests (local `vite preview`, final build)
Headless Chrome (CDP) at 1365×900 plus mobile emulation at 500×800:
- Home: 22 cards, 22 `<picture>` elements, hero `currentSrc=/optimized/khilafa_mushaf_golden_1798394262383-768.webp`, home preload `khilafa_mushaf_golden_1798394262383-768.webp`, canonical `https://noor-qalam.vercel.app/`, verification meta present, `og:image:alt` = `نور وقلم — Noor & Qalam` (the `applyMeta.ts` home-alt fix), 1 JSON-LD block.
- Direct deep links:
  - `/dawn-bee` → title `نحلة الفجر: تطويق البستان | Dawn Bee: Orchard Loop — نور وقلم`, canonical correct, `index, follow`, cover WebP `dawn_bee_faceless_1798404858659-1200.webp` loaded, 768w cover preload + `imagesrcset` 480/768/1200 + `imagesizes="100vw"`, OG 1376×768, 1 JSON-LD block.
  - `/orbital-tether` → title `صيّاد الخطاف المداري | Orbital Tether Hunter — نور وقلم`, same metadata/preload checks with `orbital_tether_card_1798403437802` WebP cover.
  - `/sunshield-mirror` → title `حامل الدرع العاكس | Sunshield Mirror — نور وقلم`, same metadata/preload checks with `sunshield_mirror_faceless_1798404858573` WebP cover.
- SPA navigation via real hub link click `/` → `/dawn-bee`: title, canonical (`https://noor-qalam.vercel.app/dawn-bee`), and OG image update; Back restores `/` with 22 cards and the home canonical.
- Legacy hash redirect from a fresh document load: `/#/sunshield-mirror` → `/sunshield-mirror` with hash cleared and correct title.
- Mobile drawer (closed): 0 dialogs, `aria-expanded="false"`; open: 1 dialog, `aria-expanded="true"`, includes `/dawn-bee`, `/orbital-tether`, `/sunshield-mirror` links; Escape and close button both restore 0 dialogs / `aria-expanded="false"`.
- Console/network: **0 console errors, 0 exceptions, 0 HTTP ≥ 400 responses**; run completed with `SMOKE_OK`.
- Earlier-pass checks still valid: `/desert-run` SPA click, Action Games filter renders 12 cards all with `<picture>`, `/qalam-learn` deep link, Arabic fonts (`Cairo`, `Amiri`), language toggle.
- Lighthouse 13.6.0 mobile against local preview (final build): home **86–90 / 100 / 100 / 100** (payload 656 KiB, 0 contrast violations), `/dawn-bee` **87 / 100 / 100 / 100** (payload 412 KiB).

### Deployment & live production verification
- Deployed with `pnpm dlx vercel@latest --prod` (project linked to `eg-website/noor-qalam` via `vercel link`): deployment `dpl_AZFswSKcwuVEL29E4KUFnteton9n` reached `READY` and was aliased to `https://noor-qalam.vercel.app` (`https://noor-qalam-au9q4wdfr-eg-website.vercel.app` is the deployment URL; inspector `https://vercel.com/eg-website/noor-qalam/AZFswSKcwuVEL29E4KUFnteton9n`).
- Vercel rebuilt the project remotely from the deployed source. Live asset hashes differ slightly from the local build (`index-BT3Nnd7A.js` 320,198 bytes / `index-CQpqp0Ou.css` 189,472 bytes live vs. `index-DCL9L_lK.js` / `index-DwhrXdST.css` locally; CSS differs only in CSSOM numeric formatting). The live entry JS contains the same `applyMeta` home-alt branch (`seo.kind === 'home' ? '${SITE_NAME_AR} — ${SITE_NAME_EN}' : …`), and all live shell/metadata checks below pass.
- Live `https://noor-qalam.vercel.app` checks (all 200):
  - `/` → 13,317 bytes HTML; shell contains Google verification meta, responsive WebP hero preload, canonical `https://noor-qalam.vercel.app/`, description with 22 experiences, `og:image:alt` = `نور وقلم — Noor & Qalam`.
  - `/dawn-bee`, `/orbital-tether`, `/sunshield-mirror` → 200 HTML; live shells contain the expected Arabic/English titles, canonical, `index, follow`, OG `1376x768` + alt, `VideoGame` JSON-LD, Google verification meta, and cover WebP preload (e.g. `/optimized/dawn_bee_faceless_1798404858659-768.webp`).
  - `/sitemap.xml` → 28 `<loc>` entries including `/dawn-bee`, `/orbital-tether`, `/sunshield-mirror`.
  - `/robots.txt` → allows all and points to `https://noor-qalam.vercel.app/sitemap.xml`.
  - `/al-mizan/leaderboard` → `<meta name="robots" content="noindex, follow">`.
  - `/optimized/dawn_bee_faceless_1798404858659-768.webp` → `image/webp`, 65,180 bytes; cover JPEG `/src/assets/images/dawn_bee_faceless_1798404858659.jpg` → 200, 868,703 bytes with `Cache-Control: public, max-age=31536000, immutable`.
- Response headers show Vercel cache hits (`X-Vercel-Cache: HIT`) and the new shell metadata is live.

### Not done / notes
- No commit or push was made; doc updates and the small `applyMeta.ts` home-alt fix remain uncommitted (the deployed build includes `applyMeta.ts`).
- `vercel link` created local `.vercel/project.json` (gitignored); the generated `.env.local` OIDC token file was removed after deploy.
- Unreferenced `public/assets/aistudio/` files were left in place.
- Async Google Fonts attempts were reverted (no score gain, FOUT risk); fonts remain a blocking stylesheet with `display=swap`.
- Remaining manual post-deploy steps: verify the URL-prefix property and submit the sitemap in Google Search Console / Bing Webmaster Tools, validate rich results and social cards, and re-run Lighthouse against production if desired.

---

## 9. Files Added / Modified

### Added
- `src/data/hubCards.ts`
- `src/seo/routes.ts`
- `src/seo/applyMeta.ts`
- `src/utils/responsiveImages.ts`
- `scripts/generate-seo.ts`
- `scripts/optimize-images.py`
- `scripts/og-image.html`
- `public/optimized/` (66 WebP files for 22 hero/card images)
- `public/og-image.jpg`
- `public/favicon.svg`
- `public/apple-touch-icon.png`
- `SEO_UPGRADE.md` (this report)

### Modified
- `index.html`
- `package.json`
- `vercel.json`
- `PROJECT_GUIDE.md`
- `src/App.tsx`
- `src/context/AppContext.tsx`
- `src/components/ErrorBoundary.tsx`
- `src/index.css`
- `src/pages/PortalHub.tsx`
- `src/pages/DawnBee.tsx`
- `src/pages/OrbitalTether.tsx`
- `src/pages/SunshieldMirror.tsx`
- `src/pages/OasisGuardians.tsx`
- `src/pages/QalamLearn.tsx`
- `src/components/AlMizanArt.tsx`
- `src/components/KhilafaComicPlate.tsx`

---

## 10. Deployment & Post-Deploy Checklist

### Completed (2026-12-28)
- [x] Linked the Vercel project (`pnpm dlx vercel@latest link --yes --project noor-qalam`) and deployed from the project root with `pnpm dlx vercel@latest --prod` — deployment `dpl_AZFswSKcwuVEL29E4KUFnteton9n` is `READY` and aliased to `https://noor-qalam.vercel.app`. Vercel Git auto-deploy remains unlinked, so CLI production deploy is the working path; redeploy with `pnpm dlx vercel@latest --prod` after building.
- [x] Confirmed the production URL is `https://noor-qalam.vercel.app` (matches the default fallback; no `SITE_URL` override needed).
- [x] Verified live URLs (live entry JS contains the `applyMeta` home-alt branch; remote-build asset hashes differ slightly from local, see §8):
  - `https://noor-qalam.vercel.app/` contains `<meta name="google-site-verification" content="1oN3CnAZxxSE0SrtkEc_jWzJpw3QwYay1o-ngljYsJY" />`, the responsive WebP hero preload, `og:image:alt` `نور وقلم — Noor & Qalam`, and the 22-experience description.
  - `/dawn-bee`, `/orbital-tether`, `/sunshield-mirror` → correct title/canonical/`index, follow`, `VideoGame` JSON-LD, 1376×768 OG dimensions + alt, Google verification meta, and WebP cover preloads when fetched directly.
  - `/sitemap.xml` → 28 URLs including the 3 latest games; `/robots.txt` → sitemap reference.
  - `/al-mizan/leaderboard` contains `<meta name="robots" content="noindex, follow">`.
  - `/optimized/dawn_bee_faceless_1798404858659-768.webp` → 200 `image/webp`; cover JPEG served with immutable cache headers.
- [x] Local Lighthouse 13.6.0 mobile on the final build (same source as production): home **86–90 / 100 / 100 / 100**, `/dawn-bee` **87 / 100 / 100 / 100**.

### Remaining manual steps
1. Re-run Lighthouse mobile on the production URL if desired, to confirm WebP/caching behave the same live.
2. In [Google Search Console](https://search.google.com/search-console) add the **URL-prefix** property `https://noor-qalam.vercel.app/` → choose **HTML tag** verification (the meta tag is already deployed) → click **Verify**. A Domain property via DNS also works.
3. Submit `https://noor-qalam.vercel.app/sitemap.xml` in Google Search Console and [Bing Webmaster Tools](https://www.bing.com/webmasters) (can import from GSC), then request indexing for key pages including `dawn-bee`, `orbital-tether`, and `sunshield-mirror`.
4. Test social previews: Facebook Sharing Debugger, LinkedIn Post Inspector, X Card Validator.
5. Test rich results with Google's Rich Results Test and URL Inspection live test (game pages should qualify for `VideoGame`).
6. For future pages: add the hub entry in `src/data/hubCards.ts` (and run `python scripts/optimize-images.py` if its image is new), add the route in `AppContext.tsx` + `App.tsx`, and add metadata to `ROUTE_SEO` in `src/seo/routes.ts` — shells, sitemap, and metadata generate automatically on the next build. If the production domain changes, set `SITE_URL=https://<domain>` in Vercel → Project Settings → Environment Variables and redeploy.
