# SEO Upgrade — Implementation Report

**Project:** Noor & Qalam (`D:\Front-End\My_Projects\Noor-Qalam`)
**Date:** 2026-12-28
**Status:** SEO upgrade deployed at `https://noor-qalam.vercel.app`; Google Search Console verification meta + Lighthouse performance/accessibility fixes are built and verified locally, pending redeploy.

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
- Lighthouse remediation: responsive WebP variants for all 21 hub card images + the hero (originals kept as JPEG fallbacks/`og:image`), `<picture>` srcset with responsive preload, `content-visibility` on offscreen hub cards, on-demand mobile drawer mounting, and a darker `--color-light-outline` token for WCAG AA contrast.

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
  - Per-route fields: Arabic/English titles and descriptions, short names, share image, `noindex` flag, breadcrumb parent, page kind (`home`, `game`, `studio`, `content`, `utility`).
  - Site names: `نور وقلم` / `Noor & Qalam`; default OG image `/og-image.jpg`.
  - `noindex, follow` routes: `/al-mizan/leaderboard`, `/noor-words/leaderboard` (excluded from the sitemap).
  - Content subpages (`/noor-words/gallery`, `/noor-words/levels`, `/qalam-trace`, `/al-mizan/chapters`, `/al-mizan/encyclopedia`) are indexable with their own metadata.

### Client-side updates
- **`src/seo/applyMeta.ts`**
  - Updates `document.title`, description, robots, canonical, OG/Twitter tags, and locale when navigating or toggling Arabic/English.
  - Uses the static shell's canonical origin in production; uses the current origin in dev.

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
    - `og:image:width`, `og:image:height`, `og:image:alt` for the default banner
    - `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
    - JSON-LD:
      - Home: `WebSite` + `ItemList` (22 experiences)
      - Game/studio: `WebSite` + `WebPage` + `WebApplication` (`GameApplication` / `EducationalApplication`, free offer) + `BreadcrumbList`
      - Content/utility: `WebSite` + `WebPage` + `BreadcrumbList`
    - `<noscript>` fallback containing the page heading/description and links to all 28 indexable routes.
    - Home-only responsive hero preload: `<link rel="preload" as="image" type="image/webp" href="…-768.webp" imagesrcset="480w/768w/1376w" imagesizes="…" fetchpriority="high" />` (matches `MediaImage`'s hero `<source>` so the preload is reused).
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
- **`scripts/optimize-images.py`** — generates 66 WebP files for the 22 hub/hero images into `public/optimized/` (quality 80, Pillow; originals untouched). Re-run after changing hub/hero artwork; `scripts/generate-seo.ts` fails the build if a referenced variant is missing.
- **`src/pages/PortalHub.tsx`** — `MediaImage` renders `<picture>` with `<source type="image/webp" srcSet sizes>` and keeps the original JPEG `<img>` as fallback. The `<img>` retains `loading`, `decoding="async"`, `fetchPriority`, `referrerPolicy`, and `onError` fallback handling. External/non-standard image URLs bypass `<picture>`.
- **`scripts/generate-seo.ts`** — home shell preloads the responsive WebP hero (`imagesrcset`/`imagesizes`/`href` 768w/`fetchpriority="high"`), matching the hero `<source>` so the browser reuses the preloaded candidate.
- Original JPEGs remain in `src/assets/images/` and are still used for `og:image`, JSON-LD, and non-hub pages.

### Rendering / main thread
- **`src/index.css`**
  - `.hub-card-cv { content-visibility: auto; contain-intrinsic-size: auto 420px; }` applied to hub cards — skips layout/paint for offscreen cards and defers lazy images until near the viewport (initial images loaded: 3 cards instead of 7).
  - Mobile drawer open/close uses compositor-only keyframe animations; the drawer DOM is now mounted **only while open** (see Accessibility).
- **`src/pages/PortalHub.tsx`**
  - Hero image uses `loading="eager" fetchPriority="high"`; cards use `loading="lazy" decoding="async"`.
  - Lazy initial render keeps DOM elements at ~693 (down from ~988 with the always-mounted drawer).

### Lighthouse remediation results
Fresh Lighthouse 13.6.0 mobile run against live `https://noor-qalam.vercel.app` (previous deploy) vs. local `vite preview` of the final build (3 consecutive runs):

| Metric | Live before | Local after |
| --- | --- | --- |
| Performance | 69 | **86** |
| Accessibility | 90 | **100** |
| Best Practices | 100 | **100** |
| SEO | 100 | **100** |
| FCP | 2.5 s | ~1.5 s (observed ~0.8 s) |
| LCP | 10.4 s | ~4.2 s simulated (observed ~1.0 s) |
| TBT | 81 ms | 28–62 ms (observed near 0) |
| CLS | 0.002 | 0.002 |
| Speed Index | 4.4 s | ~1.8–2.2 s |
| Total payload | 8,261 KiB | **656 KiB** |
| Hero request | 1,221 KiB JPEG | **100 KiB WebP (768w)** |
| Initial image requests | 8 (~7.9 MB) | **4** (hero + 3 cards, ~326 KiB) |
| Contrast violations | 20+ (4.48:1 on 11px) | **0** |

Notes:
- The remaining simulated LCP (~4.2 s) is client-rendered SPA boot/layout cost under Lighthouse's 4× CPU throttling, not image-network-bound; observed LCP is ~1.0 s locally, and hero image load duration is only ~15 ms.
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
  - Updated routing description, architecture tree, add-new-game steps (hub card + `ROUTE_SEO`), commands, Vercel section (`cleanUrls`, shell outputs, domain resolution), SEO & Search Engine Setup section, responsive WebP pipeline workflow, Google Search Console verification notes, and performance/accessibility notes.

---

## 8. Verification Performed

### Commands
- `pnpm run lint` (`tsc --noEmit`) — **passed**.
- `pnpm run build` — **passed**.
  - Build log: `[seo] site URL: https://noor-qalam.vercel.app`, `wrote 30 route HTML shells, sitemap with 28 URLs, robots.txt`.
- Unit tests: `npx --yes tsx --test src/utils/*.test.ts` — **47 passed, 0 failed** (including `rahmaniRules.test.ts`; no test files were modified).
- `python scripts/optimize-images.py` — wrote **66 WebP files for 22 images** (~5.7 MiB total) into `public/optimized/`.
- `SITE_URL` override test (with temporary `vite build`) — canonical, `og:url`, sitemap, and robots all used the override; no stale default URL remained.
- `VERCEL_PROJECT_PRODUCTION_URL` override test — protocol-less host resolved to `https://<host>`.
- `vercel.json` parsed as valid JSON.

### Dist validation script (final build)
- 30 directory index shells + 29 matching flat `.html` copies (60 HTML files total including pre-existing `assets/aistudio/code_56744f36.html`).
- 30 unique titles, 30 unique canonicals, 30 valid JSON-LD blocks, 30 `<noscript>` blocks.
- All 30 shells contain the Google HTML verification meta tag (`content="1oN3CnAZxxSE0SrtkEc_jWzJpw3QwYay1o-ngljYsJY"`).
- 2 noindex routes (both leaderboards); 28 sitemap URLs exactly matching the indexable shells.
- All `og:image` URLs resolve to existing JPEG files in `dist`; all 66 responsive WebP variants exist in `dist/optimized/`.
- Home-only preload verified: WebP hero preload with `href` 768w, `imagesrcset` 480w/768w/1376w, matching hero sizes and `fetchpriority="high"`; no other shell has an image preload.
- No leftover `SEO_PRELOAD` / `SEO_NOSCRIPT` placeholders; encoding verified (Arabic intact, no replacement characters).
- `index-l8Wbbw3y.js` 312 KB raw / ~98 KB transfer; CSS 181 KB raw / ~25 KB transfer.

### Browser smoke tests (local `vite preview`, final build)
- Home: title/canonical correct, verification meta present, hero `currentSrc=/optimized/khilafa_mushaf_golden_1798394262383-768.webp` with `loading=eager`, `fetchpriority=high`; 22 cards, 21 rendered with `<picture>` WebP srcset, only 3 card images loaded initially (lazy + `content-visibility`).
- Mobile drawer at 502×732 viewport: only 1 dialog when opened, close button works, backdrop/Escape closes it, 0 dialogs in DOM when closed.
- SPA card click → `/desert-run` updates title/canonical/OG image/robots; Back restores `/` with 22 cards; Action Games filter renders 12 cards, all with `<picture>`.
- Direct deep link `/qalam-learn` renders the page with correct title/canonical/verification meta; **0 console errors/warnings**.
- Arabic fonts (`Cairo`, `Amiri`) loaded; legacy hash redirect and language toggle verified in earlier pass.
- Lighthouse 13.6.0 mobile against local preview: 3 consecutive runs scored **86 / 100 / 100 / 100**, payload 656 KiB, 0 contrast violations (one earlier cold run showed a transient 480 ms TBT → 73; reruns stable at 86).
- Lighthouse 13.6.0 mobile against live site before fixes: 69 / 90 / 100 / 100, payload 8,261 KiB, LCP 10.4 s.

### Not done / notes
- No commit or push was made.
- Latest build (verification meta + WebP + a11y fixes) has **not been redeployed**; live site still serves the previous SEO build.
- Unreferenced `public/assets/aistudio/` files were left in place.
- Async Google Fonts attempts were reverted (no score gain, FOUT risk); fonts remain a blocking stylesheet with `display=swap`.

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

## 10. Post-Deploy Checklist

1. Run `pnpm dlx vercel@latest --prod` from the project root (Vercel Git auto-deploy failed to link the GitHub repo, so CLI production deploy is the working path). The local build is already current; redeploying uploads `dist/`.
2. Confirm the actual production URL. If it differs from `https://noor-qalam.vercel.app`, set `SITE_URL=https://<production-domain>` in Vercel → Project Settings → Environment Variables and redeploy.
3. Verify live URLs:
   - `https://<domain>/` page source contains `<meta name="google-site-verification" content="1oN3CnAZxxSE0SrtkEc_jWzJpw3QwYay1o-ngljYsJY" />` and the responsive WebP hero preload.
   - `https://<domain>/desert-run` → correct title/social image when fetched directly.
   - `https://<domain>/sitemap.xml` and `https://<domain>/robots.txt`.
   - `https://<domain>/al-mizan/leaderboard` contains `<meta name="robots" content="noindex, follow">`.
4. In [Google Search Console](https://search.google.com/search-console) add the **URL-prefix** property `https://noor-qalam.vercel.app/` → choose **HTML tag** verification (the meta tag is already deployed) → click **Verify**. A Domain property via DNS also works.
5. Submit `https://<domain>/sitemap.xml` in Google Search Console and [Bing Webmaster Tools](https://www.bing.com/webmasters) (can import from GSC), then request indexing for key pages.
6. Re-run Lighthouse mobile on the production URL to confirm the WebP upload and caching behave the same as the local preview.
7. Test social previews:
   - Facebook Sharing Debugger
   - LinkedIn Post Inspector
   - X Card Validator
8. Test rich results with Google's Rich Results Test and URL Inspection live test.
9. For future pages: add the hub entry in `src/data/hubCards.ts` (and run `python scripts/optimize-images.py` if its image is new), add the route in `AppContext.tsx` + `App.tsx`, and add metadata to `ROUTE_SEO` in `src/seo/routes.ts` — shells, sitemap, and metadata generate automatically on the next build.
