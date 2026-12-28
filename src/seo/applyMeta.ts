import type { Lang } from '../context/AppContext';
import {
  getPageDescription,
  getPageTitle,
  getRouteSeo,
  SITE_NAME_AR,
  SITE_NAME_EN,
} from './routes';

function upsertMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function resolveSiteOrigin(): string {
  if (import.meta.env.DEV) return window.location.origin;
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    try {
      const url = new URL(canonical.getAttribute('href') ?? '', window.location.origin);
      if (url.origin && url.origin !== 'null') return url.origin;
    } catch {
      // fall back to the current origin below
    }
  }
  return window.location.origin;
}

function upsertCanonical(href: string): void {
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', href);
}

/**
 * Keeps document metadata in sync with the active route and UI language.
 * Static HTML shells already contain route-specific metadata for crawlers;
 * this updates the document after client-side navigation or language toggles.
 */
export function applyRouteMeta(route: string, lang: Lang): void {
  const seo = getRouteSeo(route);
  const title = getPageTitle(seo, lang);
  const description = getPageDescription(seo, lang);
  const origin = resolveSiteOrigin();
  const canonicalUrl = `${origin}${seo.path === '/' ? '/' : seo.path}`;
  const imageUrl = /^https?:\/\//i.test(seo.image) ? seo.image : `${origin}${seo.image}`;
  const locale = lang === 'en' ? 'en_US' : 'ar_AR';

  const imageAlt =
    seo.kind === 'home'
      ? `${SITE_NAME_AR} — ${SITE_NAME_EN}`
      : lang === 'en'
        ? `${seo.nameEn ?? SITE_NAME_EN} — ${SITE_NAME_EN}`
        : `${seo.nameAr ?? SITE_NAME_AR} — ${SITE_NAME_AR}`;
  document.title = title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', seo.index ? 'index, follow' : 'noindex, follow');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('property', 'og:image:alt', imageAlt);
  upsertMeta('property', 'og:site_name', `${SITE_NAME_AR} — ${SITE_NAME_EN}`);
  upsertMeta('property', 'og:locale', locale);
  upsertMeta('property', 'og:locale:alternate', lang === 'en' ? 'ar_AR' : 'en_US');
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', imageUrl);
  upsertMeta('name', 'twitter:image:alt', imageAlt);
}
