// Rounding rules of each format. Each function takes the unrounded amount and returns
// { value, text }: the rounded number, and the text for the label ("<1", "0.5", "320").
//
// US: FDA, 21 CFR 101.9(c), as amended in 2016. Rounding is on the amount per serving.
// EU: Regulation (EU) 1169/2011 with the European Commission guidance on rounding
//     (energy whole numbers; macronutrients 0.1 g below 10 g, whole grams from 10 g;
//     "<0.5 g" below half a gram; salt to 0.01 g below 1 g, else 0.1 g).
// Computed values are a starting point. The user checks local rules before commercial use.

import { DV, DV_CALORIES } from './compute.mjs';

/** Round to the nearest multiple of `step`, half up, free of float noise. */
export function nearest(value, step) {
  const q = Math.round(value / step + 1e-9) * step;
  return Number(q.toFixed(6));
}

const dec = (v, places) => (Number.isInteger(v) ? String(v) : v.toFixed(places).replace(/\.?0+$/, ''));
const out = (value, text = dec(value, 1)) => ({ value, text });
const NA = { value: null, text: '–' };

const US_RULES = {
  // calories: <5 is 0; up to 50 in steps of 5; above 50 in steps of 10
  kcal: (v) => (v < 5 ? out(0) : out(v <= 50 ? nearest(v, 5) : nearest(v, 10))),
  // fats: <0.5 g is 0; under 5 g in steps of 0.5; from 5 g in whole grams
  fat: (v) => (v < 0.5 ? out(0) : out(v < 5 ? nearest(v, 0.5) : nearest(v, 1))),
  // cholesterol: <2 mg is 0; 2 to 5 mg reads "<5"; above 5 in steps of 5
  cholesterol: (v) => (v < 2 ? out(0) : v <= 5 ? { value: 5, text: '<5' } : out(nearest(v, 5))),
  // sodium and potassium: <5 mg is 0; up to 140 in steps of 5; above 140 in steps of 10
  sodium: (v) => (v < 5 ? out(0) : out(v <= 140 ? nearest(v, 5) : nearest(v, 10))),
  // carbohydrate and protein: <0.5 g is 0; otherwise whole grams
  carbs: (v) => (v < 0.5 ? out(0) : out(nearest(v, 1))),
  // fibre and sugars: as above, and 0.5 to under 1 g reads "<1"
  fiber: (v) => (v < 0.5 ? out(0) : v < 1 ? { value: 1, text: '<1' } : out(nearest(v, 1))),
  calcium: (v) => out(nearest(v, 10)),
  iron: (v) => out(nearest(v, 0.1)),
  vitaminD: (v) => out(nearest(v, 0.1)),
};
US_RULES.saturates = US_RULES.trans = US_RULES.fat;
US_RULES.potassium = US_RULES.sodium;
US_RULES.protein = US_RULES.carbs;
US_RULES.sugars = US_RULES.addedSugars = US_RULES.fiber;

/** US label amount for one nutrient per serving. */
export function usAmount(key, value) {
  if (value === null || value === undefined) return NA;
  const rule = US_RULES[key];
  if (!rule) throw new Error(`no US rounding rule for "${key}"`);
  return rule(value);
}

/** %DV from the unrounded amount, as a whole number. Null when the nutrient has no DV or was not supplied. */
export function percentDV(key, value) {
  if (value === null || value === undefined || !DV[key]) return null;
  return Math.round((value / DV[key]) * 100 + 1e-9);
}

/** Calories as a share of the 2,000 a day the DV table uses. Not printed on the label; used in tests. */
export const caloriePercent = (kcal) => Math.round((kcal / DV_CALORIES) * 100);

// EU: grams of fat, saturates, carbohydrate, sugars, fibre and protein
const euGrams = (v) => (v < 0.5 ? { value: 0, text: '<0.5' } : v < 10 ? out(nearest(v, 0.1), nearest(v, 0.1).toFixed(1)) : out(nearest(v, 1), String(nearest(v, 1))));
const euSalt = (v) => (v < 0.0125 ? { value: 0, text: '<0.01' } : v < 1 ? out(nearest(v, 0.01), nearest(v, 0.01).toFixed(2)) : out(nearest(v, 0.1), nearest(v, 0.1).toFixed(1)));

const EU_RULES = {
  kcal: (v) => out(Math.round(v + 1e-9), String(Math.round(v + 1e-9))),
  kj: (v) => out(Math.round(v + 1e-9), String(Math.round(v + 1e-9))),
  fat: euGrams,
  saturates: euGrams,
  carbs: euGrams,
  sugars: euGrams,
  fiber: euGrams,
  protein: euGrams,
  salt: euSalt,
};

/** EU declaration amount for one nutrient, per 100 g or per portion. */
export function euAmount(key, value) {
  if (value === null || value === undefined) return NA;
  const rule = EU_RULES[key];
  if (!rule) throw new Error(`no EU rounding rule for "${key}"`);
  return rule(value);
}
