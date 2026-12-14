// Engine tests: validation, rendering, panels, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/nutrition-md/scripts/lib/validate.mjs';
import { renderCard, renderPreview } from '../skills/nutrition-md/scripts/lib/render.mjs';
import { textDir, langDir, esc } from '../skills/nutrition-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/nutrition-md/scripts/lib/papers.mjs';
import { US_STYLES, servingsLine, DISCLAIMER } from '../skills/nutrition-md/scripts/lib/panels.mjs';
import { THEMES, THEME_IDS } from '../skills/nutrition-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const ing = (extra = {}) => ({ name: 'Oats', grams: 100, per100g: { kcal: 380, fat: 7, carbs: 68, protein: 13 }, ...extra });
const base = { name: 'Porridge', servings: 2, ingredients: [ing()] };

test('there are at least five examples, and every example is valid without warnings', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)), { errors: [], warnings: [] }, f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ ...base, name: '' }).errors.join(), /"name" is required/);
  assert.match(validate({ name: 'x', ingredients: [ing()] }).errors.join(), /"servings" is required/);
  assert.match(validate({ ...base, servings: 0 }).errors.join(), /"servings"/);
  assert.match(validate({ ...base, ingredients: [] }).errors.join(), /"ingredients" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, name: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a6' }).errors.join(), /"paper" is "a6"/);
  assert.match(validate({ ...base, usStyle: 'round' }).errors.join(), /"usStyle" is "round"/);
  assert.match(validate({ ...base, labels: ['uk'] }).errors.join(), /"labels"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: every ingredient must give the core four values, and says to ask the user', () => {
  const bad = { ...base, ingredients: [{ name: 'Oats', grams: 100, per100g: { kcal: 380 } }] };
  const errors = validate(bad).errors.join('\n');
  assert.match(errors, /per100g\.fat is required for "Oats"; ask the user for it, never guess/);
  assert.match(errors, /per100g\.carbs/);
  assert.match(errors, /per100g\.protein/);
  assert.match(validate({ ...base, ingredients: [{ name: 'x', grams: 5 }] }).errors.join(), /per100g is required/);
  assert.match(validate({ ...base, ingredients: [ing({ grams: 0 })] }).errors.join(), /grams is required/);
  assert.match(validate({ ...base, ingredients: [ing({ per100g: { kcal: -1, fat: 1, carbs: 1, protein: 1 } })] }).errors.join(), /kcal must be a number of 0 or more/);
  assert.match(validate({ ...base, ingredients: [ing({ per100g: { kcal: 1, fat: 1, carbs: 1, protein: 1, zinc: 2 } })] }).errors.join(), /unknown nutrient/);
  assert.match(validate({ ...base, ingredients: [ing({ extra: 1 })] }).errors.join(), /unknown field "ingredients\[0\]\.extra"/);
});

test('validate: warnings for impossible or doubtful values', () => {
  const w = (per100g, extra = {}) => validate({ ...base, ingredients: [ing({ per100g: { kcal: 100, fat: 5, carbs: 10, protein: 5, ...per100g } })], ...extra }).warnings.join();
  assert.match(w({ saturates: 6 }), /saturates \(6\) is above fat/);
  assert.match(w({ sugars: 11 }), /sugars \(11\) is above carbohydrate/);
  assert.match(w({ sugars: 5, addedSugars: 6 }), /added sugars/);
  assert.match(w({ fat: 60, carbs: 30, protein: 30 }), /more than 100 g/);
  assert.match(w({}, { servingSize: { label: 'bowl', grams: 10 } }), /check the servings or the serving size/);
  assert.match(validate({ ...base, ingredients: [ing(), ing()] }).warnings.join(), /appears twice/);
  assert.match(validate({ ...base, ingredients: [ing(), ing({ name: 'Milk' })].map((x, i) => (i ? { ...x, per100g: { ...x.per100g, sodium: 5 } } : x)) }).warnings.join(), /sodium is not supplied for Oats/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, description: '🌱'.repeat(300) }).errors, []);
  assert.equal(validate({ ...base, description: '🌱'.repeat(301) }).errors.length, 1);
  assert.equal(validate({ ...base, allergens: ['x'.repeat(41)] }).errors.length, 1);
});

test('validate: serving size and allergen shapes', () => {
  assert.match(validate({ ...base, servingSize: { grams: 5 } }).errors.join(), /servingSize.label/);
  assert.match(validate({ ...base, servingSize: { label: 'a' } }).errors.join(), /servingSize.grams/);
  assert.match(validate({ ...base, servingSize: 'a bowl' }).errors.join(), /servingSize/);
  assert.match(validate({ ...base, allergens: 'milk' }).errors.join(), /list of text/);
  assert.match(validate({ ...base, ingredients: [ing({ allergens: [''] })] }).errors.join(), /allergens\[0\]/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/nutrition-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/nutrition-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/nutrition-md.schema.json to skills/nutrition-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.usStyle.enum, US_STYLES);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('render: one sheet, the right page size, theme CSS, both panels, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderCard(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="card /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Porridge<\/title>/);
      assert.match(html, /Nutrition Facts/);
      assert.match(html, /Nutrition information/);
      assert.ok(html.includes(DISCLAIMER));
    }
  }
});

test('render: US style, labels, theme and paper options override the document', () => {
  assert.match(renderCard(base, { usStyle: 'tabular' }), /nf-tabular/);
  assert.match(renderCard(base, { usStyle: 'linear' }), /nf-linear/);
  assert.match(renderCard({ ...base, usStyle: 'linear' }), /nf-linear/);
  assert.doesNotMatch(renderCard(base, { labels: ['eu'] }), /Nutrition Facts/);
  assert.doesNotMatch(renderCard(base, { labels: ['us'] }), /Nutrition information/);
  assert.match(renderCard({ ...base, theme: 'lab' }), /theme-lab/);
  assert.match(renderCard({ ...base, theme: 'lab' }, { theme: 'pantry' }), /class="card theme-pantry"/);
  assert.throws(() => renderCard(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderCard(base, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderCard(base, { usStyle: 'round' }), /unknown US style/);
  assert.doesNotMatch(renderCard(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderCard(base), /fonts\.googleapis/);
});

test('render: the numbers on the panels follow the supplied values', () => {
  const doc = { name: 'T', servings: 1, ingredients: [{ name: 'X', grams: 100, per100g: { kcal: 303.7, fat: 28.955, carbs: 12.5, protein: 3, sodium: 407.9, saturates: 4.05, trans: 0, cholesterol: 0, fiber: 6.8, sugars: 4, addedSugars: 0, vitaminD: 0, calcium: 63, iron: 1.64, potassium: 730 } }] };
  const html = renderCard(doc, { labels: ['us'] });
  assert.match(html, /<b>Calories<\/b> <b>300<\/b>/);
  assert.match(html, /Total Fat <span class="nf-amt">29g<\/span><\/span><b class="nf-dv">37%<\/b>/);
  assert.match(html, /Sodium <span class="nf-amt">410 mg<\/span><\/span><b class="nf-dv">18%<\/b>/);
  assert.match(html, /Calcium <span class="nf-amt">60 mg<\/span>/);
  assert.match(html, /1 serving per container/);
  const eu = renderCard(doc, { labels: ['eu'] });
  assert.match(eu, /1271 kJ<br>304 kcal/);
});

test('render: a nutrient the user did not supply shows a dash and a dash %DV', () => {
  const html = renderCard(base, { labels: ['us'] });
  assert.match(html, /Cholesterol <span class="nf-amt">–<\/span><\/span><b class="nf-dv">–<\/b>/);
  assert.match(html, /Vitamin D <span class="nf-amt">–<\/span>/);
});

test('render: ingredients by weight, allergens in bold, one allergen line', () => {
  const doc = {
    ...base,
    allergens: ['Peanuts'],
    ingredients: [ing({ name: 'Salt', grams: 2 }), ing({ name: 'Flour', grams: 300, allergens: ['wheat'] }), ing({ name: 'Water', grams: 500 })],
  };
  const html = renderCard(doc);
  assert.match(html, /<b><bdi>Ingredients:<\/bdi><\/b> <bdi>Water<\/bdi>, <b><bdi>Flour<\/bdi><\/b>, <bdi>Salt<\/bdi>\./);
  assert.match(html, /<p class="allergen"><b><bdi>Contains:<\/bdi> <bdi>Peanuts<\/bdi>, <bdi>wheat<\/bdi>\.<\/b><\/p>/);
  assert.doesNotMatch(renderCard(base), /class="allergen"/);
});

test('servings line', () => {
  assert.equal(servingsLine(1), '1 serving per container');
  assert.equal(servingsLine(4), '4 servings per container');
  assert.equal(servingsLine(2.5), 'about 2.5 servings per container');
});

test('preview: one sheet per theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['lab'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = load('hummus-bowl-ar.json');
  assert.deepEqual(validate(doc).errors, []);
  const html = renderCard(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="card-title" dir="auto">وعاء الحمص<\/h1>/);
  assert.match(html, /<bdi>طحينة<\/bdi>/);
  assert.match(renderCard(load('chicken-rice-bowl-ja.json')), /鶏そぼろ丼/);
  assert.match(renderCard(load('borscht-ru.json')), /Борщ с говядиной/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id} has its own type pairing`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
      if (/^\.theme-[a-z]+ \.nf/.test(rule)) {
        assert.match(rule, /^[^{]+\{box-shadow:[^;]+(,[^;]+)*$/, `${id}: a theme may only add a shadow to a panel: ${rule.slice(0, 60)}`);
      }
    }
  }
});
