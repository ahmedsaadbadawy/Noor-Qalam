/**
 * Responsive image helpers shared by the hub UI and the SEO shell generator.
 * WebP derivatives live in `public/optimized/` and are produced by
 * `scripts/optimize-images.py`.
 */

export const HERO_IMAGE_SRC = '/src/assets/images/khilafa_mushaf_golden_1798394262383.jpg';
export const CARD_OPTIMIZED_WIDTHS = [480, 768, 1200] as const;
export const HERO_OPTIMIZED_WIDTHS = [480, 768, 1376] as const;

/** Must match the `sizes` used by PortalHub `<source>` elements so preloads are reused. */
export const CARD_IMAGE_SIZES = '(min-width: 1024px) 300px, (min-width: 640px) 50vw, calc(100vw - 2rem)';
export const HERO_IMAGE_SIZES =
  '(min-width: 1024px) 608px, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2rem)';

const SOURCE_IMAGE_PREFIX = '/src/assets/images/';

/**
 * Builds a WebP srcset for generated `/optimized/<name>-<width>.webp` variants.
 * Returns undefined for images that do not use the `/src/assets/images/*.jpg` convention.
 */
export function optimizedWebpSrcSet(src: string, widths: readonly number[]): string | undefined {
  if (!src.startsWith(SOURCE_IMAGE_PREFIX) || !/\.jpe?g$/i.test(src)) return undefined;
  const name = src.slice(SOURCE_IMAGE_PREFIX.length).replace(/\.jpe?g$/i, '');
  return widths.map((width) => `/optimized/${name}-${width}.webp ${width}w`).join(', ');
}
