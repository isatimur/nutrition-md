// Validate a recipe document. Zero dependencies: this mirrors schema/nutrition-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { NUTRIENT_KEYS, CORE } from './compute.mjs';
import { US_STYLES } from './panels.mjs';

export const LIMITS = { name: 120, description: 300 };
export const ING_LIMITS = { name: 80 };
export const MAX_INGREDIENTS = 60;
export const MAX_ALLERGENS = 14;
export const ALLERGEN_MAX = 40;
export const LABEL_IDS = ['us', 'eu'];
export const REQUIRED = ['name', 'servings', 'ingredients'];
const FIELDS = ['$schema', 'name', 'description', 'servings', 'servingSize', 'totalGrams', 'ingredients', 'allergens', 'labels', 'usStyle', 'theme', 'paper', 'lang'];
const ING_FIELDS = ['name', 'grams', 'per100g', 'allergens'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

function textList(list, where, errors) {
  if (!Array.isArray(list)) return void errors.push(`${where} must be a list of text`);
  if (list.length > MAX_ALLERGENS) errors.push(`${where} has ${list.length} items; the limit is ${MAX_ALLERGENS}`);
  list.forEach((a, i) => {
    if (typeof a !== 'string' || a.trim() === '') errors.push(`${where}[${i}] must be non-empty text`);
    else if (charCount(a) > ALLERGEN_MAX) errors.push(`${where}[${i}] has ${charCount(a)} characters; the limit is ${ALLERGEN_MAX}`);
  });
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.name !== 'string' || doc.name.trim() === '') errors.push('"name" is required and must be non-empty text');
  for (const key of ['$schema', 'description', 'theme', 'paper', 'lang', 'usStyle']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (!isNum(doc.servings) || doc.servings <= 0 || doc.servings > 1000) errors.push('"servings" is required and must be a number above 0 and up to 1000');
  if (doc.totalGrams !== undefined && (!isNum(doc.totalGrams) || doc.totalGrams <= 0)) errors.push('"totalGrams" must be a number above 0');
  if (doc.servingSize !== undefined) {
    const s = doc.servingSize;
    if (!isObj(s)) errors.push('"servingSize" must be an object with "label" and "grams"');
    else {
      for (const key of Object.keys(s)) if (!['label', 'grams'].includes(key)) errors.push(`unknown field "servingSize.${key}" (allowed: label, grams)`);
      if (typeof s.label !== 'string' || s.label.trim() === '') errors.push('"servingSize.label" is required, for example "1 bowl"');
      else if (charCount(s.label) > 40) errors.push(`"servingSize.label" has ${charCount(s.label)} characters; the limit is 40`);
      if (!isNum(s.grams) || s.grams <= 0) errors.push('"servingSize.grams" is required and must be a number above 0');
    }
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.usStyle === 'string' && !US_STYLES.includes(doc.usStyle)) errors.push(`"usStyle" is "${doc.usStyle}"; use one of: ${US_STYLES.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.labels !== undefined) {
    if (!Array.isArray(doc.labels) || doc.labels.length === 0 || doc.labels.some((l) => !LABEL_IDS.includes(l))) errors.push(`"labels" must be a list drawn from: ${LABEL_IDS.join(', ')}`);
  }
  if (doc.allergens !== undefined) textList(doc.allergens, '"allergens"', errors);

  if (!Array.isArray(doc.ingredients) || doc.ingredients.length === 0) {
    errors.push('"ingredients" is required: a list of at least one ingredient');
  } else {
    if (doc.ingredients.length > MAX_INGREDIENTS) errors.push(`"ingredients" has ${doc.ingredients.length} items; the limit is ${MAX_INGREDIENTS}`);
    doc.ingredients.forEach((ing, i) => {
      const where = `ingredients[${i}]`;
      if (!isObj(ing)) return void errors.push(`${where} must be an object`);
      for (const key of Object.keys(ing)) if (!ING_FIELDS.includes(key)) errors.push(`unknown field "${where}.${key}" (allowed: ${ING_FIELDS.join(', ')})`);
      if (typeof ing.name !== 'string' || ing.name.trim() === '') errors.push(`${where}.name is required and must be non-empty text`);
      else if (charCount(ing.name) > ING_LIMITS.name) errors.push(`${where}.name has ${charCount(ing.name)} characters; the limit is ${ING_LIMITS.name}`);
      if (!isNum(ing.grams) || ing.grams <= 0) errors.push(`${where}.grams is required and must be a number above 0`);
      if (ing.allergens !== undefined) textList(ing.allergens, `${where}.allergens`, errors);
      const label = typeof ing.name === 'string' && ing.name.trim() ? ing.name : where;
      if (!isObj(ing.per100g)) return void errors.push(`${where}.per100g is required: the nutrient values for 100 g of "${label}"`);
      for (const [k, v] of Object.entries(ing.per100g)) {
        if (!NUTRIENT_KEYS.includes(k)) errors.push(`unknown nutrient "${where}.per100g.${k}" (allowed: ${NUTRIENT_KEYS.join(', ')})`);
        else if (!isNum(v) || v < 0) errors.push(`${where}.per100g.${k} must be a number of 0 or more`);
      }
      for (const k of CORE) if (ing.per100g[k] === undefined) errors.push(`${where}.per100g.${k} is required for "${label}"; ask the user for it, never guess`);
      const p = ing.per100g;
      if (isNum(p.saturates) && isNum(p.fat) && p.saturates > p.fat) warnings.push(`"${label}": saturates (${p.saturates}) is above fat (${p.fat})`);
      if (isNum(p.sugars) && isNum(p.carbs) && p.sugars > p.carbs) warnings.push(`"${label}": sugars (${p.sugars}) is above carbohydrate (${p.carbs})`);
      if (isNum(p.addedSugars) && isNum(p.sugars) && p.addedSugars > p.sugars) warnings.push(`"${label}": added sugars (${p.addedSugars}) is above sugars (${p.sugars})`);
      if (isNum(p.fat) && isNum(p.carbs) && isNum(p.protein) && p.fat + p.carbs + p.protein > 100.5) warnings.push(`"${label}": fat, carbohydrate and protein add up to more than 100 g per 100 g`);
    });
    const names = doc.ingredients.map((i) => i && typeof i.name === 'string' ? i.name.trim().toLowerCase() : '');
    const dup = names.find((n, i) => n && names.indexOf(n) !== i);
    if (dup) warnings.push(`the ingredient "${dup}" appears twice; merge the amounts if it is the same item`);
    if (errors.length === 0) {
      const sum = doc.ingredients.reduce((s, i) => s + i.grams, 0);
      const total = isNum(doc.totalGrams) ? doc.totalGrams : sum;
      if (isNum(doc.totalGrams) && Math.abs(doc.totalGrams - sum) / sum > 0.6) warnings.push(`"totalGrams" (${doc.totalGrams}) is far from the ingredient weights (${sum} g); it is the weight after cooking`);
      if (doc.servingSize && isNum(doc.servings) && Math.abs(doc.servings * doc.servingSize.grams - total) / total > 0.15) {
        warnings.push(`${doc.servings} x ${doc.servingSize.grams} g is ${doc.servings * doc.servingSize.grams} g, but the recipe weighs ${Math.round(total)} g; check the servings or the serving size`);
      }
      for (const k of NUTRIENT_KEYS) {
        if (k === 'kj') continue;
        const lacking = doc.ingredients.filter((i) => !isNum(i.per100g[k])).map((i) => i.name);
        if (lacking.length && lacking.length < doc.ingredients.length) warnings.push(`${k} is not supplied for ${lacking.join(', ')}, so its total shows as "–". Add the value or a 0.`);
      }
    }
  }
  return { errors, warnings };
}
