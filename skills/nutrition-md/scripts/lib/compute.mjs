// The arithmetic. Only the values the user supplied go in: sums, per-100 g, per-serving.
// Nothing here looks up or guesses a nutrient. A nutrient that any ingredient leaves out
// is "not supplied" (null) in the total, never zero.

export const KJ_PER_KCAL = 4.184;
export const SALT_PER_SODIUM = 2.5; // salt = sodium x 2.5 (EU 1169/2011, annex I)

/** The nutrients an ingredient may carry per 100 g, with the unit of each. */
export const NUTRIENTS = {
  kcal: { label: 'Energy', unit: 'kcal' },
  fat: { label: 'Total fat', unit: 'g' },
  saturates: { label: 'Saturated fat', unit: 'g' },
  trans: { label: 'Trans fat', unit: 'g' },
  cholesterol: { label: 'Cholesterol', unit: 'mg' },
  sodium: { label: 'Sodium', unit: 'mg' },
  carbs: { label: 'Total carbohydrate', unit: 'g' },
  fiber: { label: 'Dietary fibre', unit: 'g' },
  sugars: { label: 'Total sugars', unit: 'g' },
  addedSugars: { label: 'Added sugars', unit: 'g' },
  protein: { label: 'Protein', unit: 'g' },
  vitaminD: { label: 'Vitamin D', unit: 'mcg' },
  calcium: { label: 'Calcium', unit: 'mg' },
  iron: { label: 'Iron', unit: 'mg' },
  potassium: { label: 'Potassium', unit: 'mg' },
  kj: { label: 'Energy', unit: 'kJ' },
};
export const NUTRIENT_KEYS = Object.keys(NUTRIENTS);
/** Every ingredient must give these four. */
export const CORE = ['kcal', 'fat', 'carbs', 'protein'];

/**
 * Daily Values for adults and children aged 4 and over.
 * Source: U.S. FDA, 21 CFR 101.9(c)(9) as amended by the 2016 labelling final rule
 * (81 FR 33742), and the FDA Daily Value reference table. Calories: 2,000 a day.
 */
export const DV = {
  fat: 78,
  saturates: 20,
  cholesterol: 300,
  sodium: 2300,
  carbs: 275,
  fiber: 28,
  addedSugars: 50,
  vitaminD: 20,
  calcium: 1300,
  iron: 18,
  potassium: 4700,
};
export const DV_CALORIES = 2000;
export const DV_SOURCE = 'U.S. FDA Daily Values, 21 CFR 101.9(c)(9), 2016 final rule';

const n = (v) => typeof v === 'number' && Number.isFinite(v);

/** Total weight of the recipe in grams: `totalGrams` when given, else the sum of the ingredients. */
export function recipeGrams(doc) {
  if (n(doc.totalGrams)) return doc.totalGrams;
  return doc.ingredients.reduce((s, i) => s + i.grams, 0);
}

/** Weight of one serving in grams: the serving size when given, else the total over the servings. */
export function servingGrams(doc) {
  if (doc.servingSize && n(doc.servingSize.grams)) return doc.servingSize.grams;
  return recipeGrams(doc) / doc.servings;
}

/**
 * Sum the supplied values. Returns { total, per100, perServing, missing, totalGrams, servingGrams }.
 * Each map holds a number per nutrient, or null when any ingredient did not supply it.
 * Salt (g) comes from sodium. Energy in kJ comes from kcal unless every ingredient gave kJ.
 */
export function compute(doc) {
  const totalGrams = recipeGrams(doc);
  const serving = servingGrams(doc);
  const total = {};
  const missing = {};
  for (const key of NUTRIENT_KEYS) {
    const lacking = doc.ingredients.filter((i) => !n(i.per100g?.[key])).map((i) => i.name);
    if (lacking.length) {
      total[key] = null;
      missing[key] = lacking;
    } else {
      total[key] = doc.ingredients.reduce((s, i) => s + (i.grams * i.per100g[key]) / 100, 0);
    }
  }
  if (total.kj === null) {
    total.kj = total.kcal === null ? null : total.kcal * KJ_PER_KCAL;
    delete missing.kj;
  }
  total.salt = total.sodium === null ? null : (total.sodium * SALT_PER_SODIUM) / 1000;
  const scale = (factor) => Object.fromEntries(Object.entries(total).map(([k, v]) => [k, v === null ? null : v * factor]));
  return {
    totalGrams,
    servingGrams: serving,
    servings: doc.servings,
    total,
    per100: scale(100 / totalGrams),
    perServing: scale(serving / totalGrams),
    missing,
  };
}

/** Ingredients in descending weight order. Ties keep the order the user gave. */
export function byWeight(ingredients) {
  return ingredients
    .map((item, index) => ({ item, index }))
    .sort((a, b) => b.item.grams - a.item.grams || a.index - b.index)
    .map((x) => x.item);
}

/** Allergens: the recipe's own list first, then each ingredient's, without repeats (case-blind). */
export function allergenList(doc) {
  const seen = new Set();
  const out = [];
  for (const a of [...(doc.allergens || []), ...doc.ingredients.flatMap((i) => i.allergens || [])]) {
    const key = a.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(a.trim());
  }
  return out;
}
