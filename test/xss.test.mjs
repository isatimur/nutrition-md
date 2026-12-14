// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme, paper and panel style;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderCard, renderPreview } from '../skills/nutrition-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/nutrition-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/nutrition-md/scripts/lib/papers.mjs';
import { US_STYLES } from '../skills/nutrition-md/scripts/lib/panels.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

const per100g = { kcal: 100, fat: 5, carbs: 10, protein: 5 };

/** A recipe with the given hostile text in every text field. */
const recipe = (text) => ({
  name: text('name'),
  description: text('description'),
  servings: 2,
  servingSize: { label: text('servingSize'), grams: 150 },
  allergens: [text('allergen')],
  ingredients: [
    { name: text('ingredient'), grams: 100, allergens: [text('ingredient allergen')], per100g },
    { name: 'Water', grams: 100, per100g },
  ],
});

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme, paper and US style are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = recipe(() => attack);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        for (const usStyle of US_STYLES) assertSafe(renderCard(doc, { theme, paper, usStyle }), `${theme}/${paper}/${usStyle}: ${attack}`);
      }
    }
  }
});

test('each field is escaped on its own', () => {
  for (const field of ['name', 'description', 'servingSize', 'allergen', 'ingredient', 'ingredient allergen']) {
    const html = renderCard(recipe((f) => (f === field ? ATTACKS[0] : 'x')));
    assertSafe(html, field);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/, `${field}: shown as text`);
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderCard({ ...recipe(() => 'x'), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(recipe(() => ATTACKS[1])), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = recipe(() => text(10));
    const theme = THEME_IDS[i % THEME_IDS.length];
    const usStyle = US_STYLES[i % US_STYLES.length];
    try {
      assertSafe(renderCard(doc, { theme, usStyle }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
