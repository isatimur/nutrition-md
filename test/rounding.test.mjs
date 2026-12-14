// The arithmetic and the rounding rules of each format. Values come from the user; nothing is looked up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { usAmount, euAmount, percentDV, nearest } from '../skills/nutrition-md/scripts/lib/rounding.mjs';
import { compute, byWeight, allergenList, DV } from '../skills/nutrition-md/scripts/lib/compute.mjs';

const us = (key, v) => usAmount(key, v).text;
const eu = (key, v) => euAmount(key, v).text;

test('nearest rounds half up without float noise', () => {
  assert.equal(nearest(2.25, 0.5), 2.5);
  assert.equal(nearest(0.15, 0.1), 0.2);
  assert.equal(nearest(14.5, 1), 15);
});

test('US calories: <5 is 0, to 50 by 5, above 50 by 10', () => {
  assert.equal(us('kcal', 4.9), '0');
  assert.equal(us('kcal', 5), '5');
  assert.equal(us('kcal', 47.4), '45');
  assert.equal(us('kcal', 50), '50');
  assert.equal(us('kcal', 303.7), '300');
  assert.equal(us('kcal', 305), '310');
});

test('US fats: <0.5 g is 0, under 5 g by 0.5, from 5 g by 1', () => {
  for (const k of ['fat', 'saturates', 'trans']) {
    assert.equal(us(k, 0.49), '0');
    assert.equal(us(k, 0.5), '0.5');
    assert.equal(us(k, 3.4), '3.5');
    assert.equal(us(k, 4.9), '5');
    assert.equal(us(k, 28.955), '29');
  }
});

test('US cholesterol: <2 mg is 0, 2 to 5 mg is "<5", above 5 by 5', () => {
  assert.equal(us('cholesterol', 1.9), '0');
  assert.equal(us('cholesterol', 3), '<5');
  assert.equal(us('cholesterol', 5), '<5');
  assert.equal(us('cholesterol', 52), '50');
  assert.equal(us('cholesterol', 372), '370');
});

test('US sodium and potassium: <5 is 0, to 140 by 5, above 140 by 10', () => {
  for (const k of ['sodium', 'potassium']) {
    assert.equal(us(k, 4), '0');
    assert.equal(us(k, 138), '140');
    assert.equal(us(k, 407.93), '410');
    assert.equal(us(k, 144), '140');
    assert.equal(us(k, 146), '150');
  }
});

test('US carbohydrate and protein: <0.5 g is 0, else whole grams; fibre and sugars add "<1"', () => {
  assert.equal(us('carbs', 0.4), '0');
  assert.equal(us('carbs', 12.52), '13');
  assert.equal(us('protein', 0.5), '1');
  assert.equal(us('fiber', 0.4), '0');
  assert.equal(us('fiber', 0.7), '<1');
  assert.equal(us('sugars', 0.99), '<1');
  assert.equal(us('addedSugars', 7.4), '7');
});

test('US vitamin D, calcium, iron', () => {
  assert.equal(us('vitaminD', 1.14), '1.1');
  assert.equal(us('calcium', 63), '60');
  assert.equal(us('calcium', 65), '70');
  assert.equal(us('iron', 1.64), '1.6');
});

test('US: a missing value is a dash, never a zero', () => {
  assert.deepEqual(usAmount('fat', null), { value: null, text: '–' });
  assert.deepEqual(euAmount('fat', undefined), { value: null, text: '–' });
});

test('%DV comes from the cited table and the unrounded amount', () => {
  assert.equal(DV.fat, 78);
  assert.equal(DV.sodium, 2300);
  assert.equal(percentDV('fat', 28.955), 37);
  assert.equal(percentDV('sodium', 407.93), 18);
  assert.equal(percentDV('fiber', 6.8), 24);
  assert.equal(percentDV('trans', 1), null);
  assert.equal(percentDV('protein', 20), null);
  assert.equal(percentDV('fat', null), null);
});

test('EU energy in whole numbers; macronutrients by 0.1 g below 10 g, whole grams from 10 g', () => {
  assert.equal(eu('kcal', 128.69), '129');
  assert.equal(eu('kj', 538.42), '538');
  assert.equal(eu('fat', 0.49), '<0.5');
  assert.equal(eu('fat', 0.5), '0.5');
  assert.equal(eu('fat', 1.717), '1.7');
  assert.equal(eu('fat', 9.96), '10.0');
  assert.equal(eu('fat', 12.27), '12');
  assert.equal(eu('protein', 4.84), '4.8');
});

test('EU salt: "<0.01" below 0.0125 g, 0.01 g steps below 1 g, 0.1 g from 1 g', () => {
  assert.equal(eu('salt', 0.01), '<0.01');
  assert.equal(eu('salt', 0.432), '0.43');
  assert.equal(eu('salt', 1.04), '1.0');
  assert.equal(eu('salt', 2.4), '2.4');
});

test('a rule that does not exist throws', () => {
  assert.throws(() => usAmount('salt', 1), /no US rounding rule/);
  assert.throws(() => euAmount('cholesterol', 1), /no EU rounding rule/);
});

const base = (extra = {}) => ({
  name: 'T',
  servings: 2,
  ingredients: [
    { name: 'A', grams: 100, per100g: { kcal: 100, fat: 10, carbs: 20, protein: 5, sodium: 400 } },
    { name: 'B', grams: 300, per100g: { kcal: 20, fat: 0, carbs: 4, protein: 1, sodium: 0 } },
  ],
  ...extra,
});

test('compute: sums, per 100 g and per serving', () => {
  const c = compute(base());
  assert.equal(c.totalGrams, 400);
  assert.equal(c.servingGrams, 200);
  assert.equal(c.total.kcal, 160);
  assert.equal(c.per100.kcal, 40);
  assert.equal(c.perServing.kcal, 80);
  assert.equal(c.total.fat, 10);
  assert.equal(c.perServing.protein, 4);
  assert.ok(Math.abs(c.total.kj - 160 * 4.184) < 1e-9);
  assert.ok(Math.abs(c.total.salt - (400 * 2.5) / 1000) < 1e-9);
});

test('compute: the serving size and totalGrams override the defaults', () => {
  const c = compute(base({ servingSize: { label: 'x', grams: 100 }, totalGrams: 320 }));
  assert.equal(c.totalGrams, 320);
  assert.equal(c.servingGrams, 100);
  assert.equal(c.per100.kcal, 160 / 3.2);
  assert.equal(c.perServing.kcal, (160 / 320) * 100);
});

test('compute: a nutrient any ingredient leaves out is not supplied, never zero', () => {
  const c = compute(base());
  assert.equal(c.total.saturates, null);
  assert.equal(c.perServing.saturates, null);
  assert.deepEqual(c.missing.saturates, ['A', 'B']);
  assert.equal(c.total.salt === null, false);
  const doc = base();
  delete doc.ingredients[1].per100g.sodium;
  assert.equal(compute(doc).total.salt, null);
});

test('compute: kJ from the user wins over kcal x 4.184', () => {
  const doc = base();
  doc.ingredients[0].per100g.kj = 400;
  doc.ingredients[1].per100g.kj = 80;
  assert.equal(compute(doc).total.kj, 400 + 240);
});

test('ingredients sort by weight, heaviest first, ties in the given order', () => {
  const list = byWeight([{ name: 'a', grams: 5 }, { name: 'b', grams: 50 }, { name: 'c', grams: 5 }, { name: 'd', grams: 20 }]);
  assert.deepEqual(list.map((i) => i.name), ['b', 'd', 'a', 'c']);
});

test('allergens merge without repeats, ignoring case', () => {
  const doc = base({ allergens: ['Milk', 'nuts'] });
  doc.ingredients[0].allergens = ['milk', 'Wheat'];
  doc.ingredients[1].allergens = ['WHEAT '];
  assert.deepEqual(allergenList(doc), ['Milk', 'nuts', 'Wheat']);
});
