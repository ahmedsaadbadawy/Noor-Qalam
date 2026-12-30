import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLoaderPercent,
  getHomePreloadUrls,
  getRouteLoaderMeta,
  getRoutePreloadUrls,
} from './preload';

test('getHomePreloadUrls returns hero plus initial hub card WebP images', () => {
  const desktopUrls = getHomePreloadUrls(1280);
  const mobileUrls = getHomePreloadUrls(390);
  assert.ok(desktopUrls.length >= 6);
  assert.ok(desktopUrls[0].endsWith('-768.webp'));
  assert.ok(mobileUrls[0].endsWith('-480.webp'));
});

test('getRoutePreloadUrls includes game cover and Oasis Guardians dialog assets', () => {
  const desertUrls = getRoutePreloadUrls('/desert-run');
  assert.equal(desertUrls.length, 1);
  assert.ok(desertUrls[0].includes('desert_run_card'));

  const ogUrls = getRoutePreloadUrls('/oasis-guardians');
  assert.ok(ogUrls.length >= 10);
  assert.ok(ogUrls.every((u) => u.endsWith('.webp')));
});

test('getRouteLoaderMeta returns bilingual home and game titles', () => {
  const home = getRouteLoaderMeta('/');
  assert.equal(home.isHome, true);
  assert.equal(home.titleAr, 'نور وقلم');

  const game = getRouteLoaderMeta('/sky-glider');
  assert.equal(game.isHome, false);
  assert.equal(game.titleEn, 'Sky Glider');
});

test('computeLoaderPercent clamps and weights chunk and image progress', () => {
  assert.equal(computeLoaderPercent(false, 0), 8);
  assert.equal(computeLoaderPercent(true, 0), 35);
  assert.equal(computeLoaderPercent(true, 0.5), 68);
  assert.equal(computeLoaderPercent(true, 1), 100);
  assert.equal(computeLoaderPercent(false, 2), 73);
});
