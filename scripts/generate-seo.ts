import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_OG_IMAGE,
  SEO_ROUTES,
  SITE_NAME_AR,
  SITE_NAME_EN,
  getStaticDescription,
  type RouteSeo,
} from '../src/seo/routes';
import { HUB_CARDS } from '../src/data/hubCards';
import {
  CARD_OPTIMIZED_WIDTHS,
  HERO_IMAGE_SIZES,
  HERO_IMAGE_SRC,
  HERO_OPTIMIZED_WIDTHS,
  optimizedWebpSrcSet,
} from '../src/utils/responsiveImages';

const ROOT = process.cwd();
const DIST_DIR = path.resolve(ROOT, 'dist');
const DEFAULT_SITE_URL = 'https://noor-qalam.vercel.app';

function resolveSiteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) {
    const host = vercelProduction.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    return `https://${host}`;
  }
  return DEFAULT_SITE_URL;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value: string): string {
  return escapeHtml(value).replace(/&#39;/g, '&apos;');
}

function absoluteUrl(siteUrl: string, routePath: string): string {
  return routePath === '/' ? `${siteUrl}/` : `${siteUrl}${routePath}`;
}

function absoluteImageUrl(siteUrl: string, image: string): string {
  if (/^https?:\/\//i.test(image)) return image;
  return `${siteUrl}${image.startsWith('/') ? image : `/${image}`}`;
}

function jsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function readJpegSize(filePath: string): { width: number; height: number } | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const buf = fs.readFileSync(filePath);
    if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf.readUInt16BE(i);
      const len = buf.readUInt16BE(i + 2);
      if (marker === 0xffc0 || marker === 0xffc1 || marker === 0xffc2) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
    return null;
  } catch {
    return null;
  }
}

function buildJsonLd(seo: RouteSeo, siteUrl: string): unknown {
  const canonical = absoluteUrl(siteUrl, seo.path);
  const imageUrl = absoluteImageUrl(siteUrl, seo.image);
  const websiteId = `${siteUrl}/#website`;

  const website = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: `${SITE_NAME_AR} — ${SITE_NAME_EN}`,
    alternateName: [SITE_NAME_AR, SITE_NAME_EN],
    url: `${siteUrl}/`,
    inLanguage: ['ar', 'en'],
  };

  if (seo.kind === 'home') {
    const itemList = {
      '@type': 'ItemList',
      name: 'Noor & Qalam experiences',
      numberOfItems: HUB_CARDS.length,
      itemListElement: HUB_CARDS.map((card, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(siteUrl, card.route),
        name: `${card.titleAr} — ${card.titleEn}`,
      })),
    };
    return { '@context': 'https://schema.org', '@graph': [website, itemList] };
  }

  const pageId = `${canonical}#webpage`;
  const displayNameAr = seo.nameAr ?? seo.titleAr;
  const displayNameEn = seo.nameEn ?? seo.titleEn;
  const webpage: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': pageId,
    url: canonical,
    name: displayNameAr,
    description: seo.descriptionAr,
    inLanguage: ['ar', 'en'],
    isPartOf: { '@id': websiteId },
    primaryImageOfPage: { '@type': 'ImageObject', url: imageUrl },
  };

  const graph: Record<string, unknown>[] = [website, webpage];

  if (seo.kind === 'game' || seo.kind === 'studio') {
    const appId = `${canonical}#app`;
    const isGame = seo.kind === 'game';
    const application: Record<string, unknown> = {
      '@type': isGame ? ['WebApplication', 'VideoGame'] : 'WebApplication',
      '@id': appId,
      name: `${displayNameAr} — ${displayNameEn}`,
      alternateName: [displayNameAr, displayNameEn],
      url: canonical,
      description: seo.descriptionEn,
      image: imageUrl,
      screenshot: imageUrl,
      applicationCategory: isGame ? 'GameApplication' : 'EducationalApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript',
      inLanguage: ['ar', 'en'],
      isAccessibleForFree: true,
      isPartOf: { '@id': websiteId },
      publisher: {
        '@type': 'Organization',
        name: `${SITE_NAME_AR} — ${SITE_NAME_EN}`,
        url: `${siteUrl}/`,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };
    if (isGame) {
      application.gamePlatform = 'Web Browser';
      application.playMode = 'SinglePlayer';
    }
    webpage.mainEntity = { '@id': appId };
    graph.push(application);
  }

  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: `${SITE_NAME_AR} — ${SITE_NAME_EN}`,
      item: `${siteUrl}/`,
    },
  ];

  if (seo.parentPath) {
    const parent = SEO_ROUTES.find((item) => item.path === seo.parentPath);
    if (parent) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: breadcrumbItems.length + 1,
        name: parent.nameEn ?? parent.titleEn,
        item: absoluteUrl(siteUrl, parent.path),
      });
    }
  }

  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: displayNameEn,
    item: canonical,
  });

  graph.push({
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: breadcrumbItems,
  });

  return { '@context': 'https://schema.org', '@graph': graph };
}

function buildSeoBlock(seo: RouteSeo, siteUrl: string): string {
  const title = seo.titleAr;
  const description = getStaticDescription(seo);
  const canonical = absoluteUrl(siteUrl, seo.path);
  const image = absoluteImageUrl(siteUrl, seo.image);
  const isDefaultImage = seo.image === DEFAULT_OG_IMAGE;
  const imageAlt =
    seo.kind === 'home'
      ? `${SITE_NAME_AR} — ${SITE_NAME_EN}`
      : `${seo.nameAr ?? seo.titleAr} — ${seo.nameEn ?? seo.titleEn}`;
  const imageDims = isDefaultImage
    ? { width: 1200, height: 630 }
    : /^https?:\/\//i.test(seo.image)
      ? null
      : readJpegSize(path.join(DIST_DIR, seo.image.replace(/^\//, '')));
  const robots = seo.index ? 'index, follow' : 'noindex, follow';

  const lines = [
    `    <title>${escapeHtml(title)}</title>`,
    `    <meta name="description" content="${escapeHtml(description)}" />`,
    `    <meta name="robots" content="${robots}" />`,
    `    <link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${escapeHtml(`${SITE_NAME_AR} — ${SITE_NAME_EN}`)}" />`,
    `    <meta property="og:title" content="${escapeHtml(title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(description)}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `    <meta property="og:image" content="${escapeHtml(image)}" />`,
    ...(imageDims
      ? [
          `    <meta property="og:image:width" content="${imageDims.width}" />`,
          `    <meta property="og:image:height" content="${imageDims.height}" />`,
        ]
      : []),
    `    <meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`,
    `    <meta property="og:locale" content="ar_AR" />`,
    `    <meta property="og:locale:alternate" content="en_US" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(image)}" />`,
    `    <meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />`,
    `    <script type="application/ld+json">${jsonForScript(buildJsonLd(seo, siteUrl))}</script>`,
  ];
  return `<!-- SEO_START -->\n${lines.join('\n')}\n    <!-- SEO_END -->`;
}

function buildNoscript(seo: RouteSeo): string {
  const isHome = seo.kind === 'home';
  const headingAr = isHome ? SITE_NAME_AR : (seo.nameAr ?? seo.titleAr);
  const headingEn = isHome ? SITE_NAME_EN : (seo.nameEn ?? seo.titleEn);
  const indexable = SEO_ROUTES.filter((item) => item.index);
  const links = indexable
    .map((item) => {
      const label =
        item.kind === 'home'
          ? `${SITE_NAME_AR} — ${SITE_NAME_EN}`
          : `${item.nameAr ?? item.titleAr} — ${item.nameEn ?? item.titleEn}`;
      const current = item.path === seo.path ? ' aria-current="page"' : '';
      return `        <li><a href="${escapeHtml(item.path)}"${current} style="color:#0E3F2D;font-weight:600;text-decoration:none">${escapeHtml(label)}</a></li>`;
    })
    .join('\n');

  return [
    '<noscript>',
    `  <main dir="rtl" style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:Amiri,Cairo,'Segoe UI',Tahoma,sans-serif;line-height:1.8;color:#1f2937;background:#FBF8F1;min-height:100vh;box-sizing:border-box">`,
    `    <p style="margin:0 0 8px;font-size:14px;font-weight:700;color:#8a6a1f">نور وقلم — Noor &amp; Qalam</p>`,
    `    <h1 style="margin:0 0 14px;font-size:32px;line-height:1.3;color:#0E3F2D">${escapeHtml(headingAr)} — ${escapeHtml(headingEn)}</h1>`,
    `    <p style="margin:0 0 8px;font-size:17px">${escapeHtml(seo.descriptionAr)}</p>`,
    `    <p dir="ltr" lang="en" style="margin:0 0 22px;font-size:14px;color:#4b5563;text-align:right">${escapeHtml(seo.descriptionEn)}</p>`,
    `    <h2 style="margin:0 0 10px;font-size:20px;color:#0E3F2D">استكشف التجارب — Explore</h2>`,
    `    <ul style="list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px 18px">`,
    links,
    `    </ul>`,
    `  </main>`,
    `</noscript>`,
  ].join('\n');
}

function writeRouteShells(siteUrl: string): number {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf8');
  const start = template.indexOf('<!-- SEO_START -->');
  const end = template.indexOf('<!-- SEO_END -->');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('dist/index.html is missing the <!-- SEO_START --> / <!-- SEO_END --> markers.');
  }
  if (!template.includes('<!-- SEO_NOSCRIPT -->')) {
    throw new Error('dist/index.html is missing the <!-- SEO_NOSCRIPT --> marker.');
  }
  const before = template.slice(0, start);
  const after = template.slice(end + '<!-- SEO_END -->'.length);

  const heroSrcSet = optimizedWebpSrcSet(HERO_IMAGE_SRC, HERO_OPTIMIZED_WIDTHS);
  const heroFallback = heroSrcSet?.split(', ').find((candidate) => candidate.endsWith(' 768w'))?.split(' ')[0] ?? '';
  const homePreload = `<link rel="preload" as="image" type="image/webp" href="${heroFallback}" imagesrcset="${heroSrcSet}" imagesizes="${HERO_IMAGE_SIZES}" fetchpriority="high" />`;

  for (const seo of SEO_ROUTES) {
    const block = buildSeoBlock(seo, siteUrl);
    let html = `${before}${block}${after}`;
    if (html.includes('<!-- SEO_PRELOAD -->')) {
      let preload = '';
      if (seo.kind === 'home') {
        preload = homePreload;
      } else if (seo.kind === 'game' || seo.kind === 'studio') {
        const coverSrcSet = optimizedWebpSrcSet(seo.image, CARD_OPTIMIZED_WIDTHS);
        const coverFallback =
          coverSrcSet?.split(', ').find((candidate) => candidate.endsWith(' 768w'))?.split(' ')[0] ?? '';
        if (coverSrcSet && coverFallback) {
          preload = `<link rel="preload" as="image" type="image/webp" href="${coverFallback}" imagesrcset="${coverSrcSet}" imagesizes="100vw" fetchpriority="high" />`;
        }
      }
      html = html.replace('<!-- SEO_PRELOAD -->', preload);
    }
    html = html.replace('<!-- SEO_NOSCRIPT -->', buildNoscript(seo));
    if (seo.path === '/') {
      fs.writeFileSync(templatePath, html);
    } else {
      const segments = seo.path.split('/').filter(Boolean);
      const outFile = path.join(DIST_DIR, ...segments, 'index.html');
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, html);
      // Vercel's cleanUrls serves /route from dist/route.html; directory index covers other static hosts.
      fs.writeFileSync(path.join(DIST_DIR, ...segments.slice(0, -1), `${segments[segments.length - 1]}.html`), html);
    }
  }
  return SEO_ROUTES.length;
}

function writeSitemap(siteUrl: string): number {
  const today = new Date().toISOString().slice(0, 10);
  const indexable = SEO_ROUTES.filter((seo) => seo.index);
  const urls = indexable
    .map((seo) => {
      const loc = absoluteUrl(siteUrl, seo.path);
      const priority = seo.kind === 'home' ? '1.0' : seo.parentPath ? '0.6' : '0.8';
      const changefreq = seo.kind === 'home' ? 'weekly' : seo.parentPath ? 'monthly' : 'monthly';
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml);
  return indexable.length;
}

function writeRobots(siteUrl: string): void {
  const content = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), content);
}

function verifyImages(siteUrl: string): void {
  const missing: string[] = [];
  for (const seo of SEO_ROUTES) {
    if (/^https?:\/\//i.test(seo.image)) continue;
    const filePath = path.join(DIST_DIR, seo.image.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) {
      missing.push(`${seo.image} (used by ${seo.path})`);
    }
  }
  const defaultImage = path.join(DIST_DIR, DEFAULT_OG_IMAGE.replace(/^\//, ''));
  if (!fs.existsSync(defaultImage)) {
    throw new Error(`Missing default Open Graph image at ${defaultImage} (${siteUrl}${DEFAULT_OG_IMAGE})`);
  }

  // Responsive WebP variants used by the hub hero preload and the card <picture> sources.
  const responsiveSrcSets = [
    optimizedWebpSrcSet(HERO_IMAGE_SRC, HERO_OPTIMIZED_WIDTHS),
    ...HUB_CARDS.map((card) => optimizedWebpSrcSet(card.img || '', CARD_OPTIMIZED_WIDTHS)),
  ];
  for (const srcSet of responsiveSrcSets) {
    if (!srcSet) continue;
    for (const candidate of srcSet.split(', ')) {
      const variant = candidate.split(' ')[0];
      if (!fs.existsSync(path.join(DIST_DIR, variant.replace(/^\//, '')))) {
        missing.push(`${variant} (responsive WebP variant; run scripts/optimize-images.py)`);
      }
    }
  }
  if (missing.length) {
    throw new Error(`Missing image files in dist:\n${missing.join('\n')}`);
  }
}

function main(): void {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ does not exist. Run "vite build" before generating SEO files.');
  }
  const siteUrl = resolveSiteUrl();
  verifyImages(siteUrl);
  const shellCount = writeRouteShells(siteUrl);
  const sitemapCount = writeSitemap(siteUrl);
  writeRobots(siteUrl);
  console.log(`[seo] site URL: ${siteUrl}`);
  console.log(`[seo] wrote ${shellCount} route HTML shells, sitemap with ${sitemapCount} URLs, robots.txt`);
}

main();
