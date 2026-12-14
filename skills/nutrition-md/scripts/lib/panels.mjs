// The two panels. They keep their regulated look in every theme: black on white,
// heavy rules, the order and wording the formats use. Themes style the sheet around them.
// Every user string goes through esc().

import { esc } from './text.mjs';
import { usAmount, euAmount, percentDV } from './rounding.mjs';

export const US_STYLES = ['standard', 'tabular', 'linear'];
export const DISCLAIMER = 'Computed from the values you supplied. Check local rules before commercial use.';
export const DV_NOTE =
  '* The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.';

const g = (r) => r.text;
const withUnit = (r, unit) => (r.value === null ? '–' : `${r.text}${unit === 'mcg' ? ' mcg' : unit === 'mg' ? ' mg' : 'g'}`);
const pct = (key, value) => {
  const p = percentDV(key, value);
  return p === null ? '–' : `${p}%`;
};

/** "1 serving per container", "2 servings per container", "about 2.5 servings per container". */
export function servingsLine(servings) {
  if (servings === 1) return '1 serving per container';
  return `${Number.isInteger(servings) ? '' : 'about '}${servings} servings per container`;
}

/** Serving size text: "1 bowl (240 g)". */
export function servingText(doc, grams) {
  const label = doc.servingSize?.label ? `<bdi>${esc(doc.servingSize.label)}</bdi>` : '1 serving';
  return `${label} (${Math.round(grams * 10) / 10} g)`;
}

// Rows of the US panel: [key, label, indent, bold]
const US_MAIN = [
  ['fat', 'Total Fat', 0],
  ['saturates', 'Saturated Fat', 1],
  ['trans', 'Trans Fat', 1, 'italic'],
  ['cholesterol', 'Cholesterol', 0],
  ['sodium', 'Sodium', 0],
  ['carbs', 'Total Carbohydrate', 0],
  ['fiber', 'Dietary Fiber', 1],
  ['sugars', 'Total Sugars', 1],
  ['addedSugars', 'Added Sugars', 2],
  ['protein', 'Protein', 0],
];
const US_MICRO = [
  ['vitaminD', 'Vitamin D', 'mcg'],
  ['calcium', 'Calcium', 'mg'],
  ['iron', 'Iron', 'mg'],
  ['potassium', 'Potassium', 'mg'],
];
const UNIT = { fat: 'g', saturates: 'g', trans: 'g', cholesterol: 'mg', sodium: 'mg', carbs: 'g', fiber: 'g', sugars: 'g', addedSugars: 'g', protein: 'g' };
const NO_DV = new Set(['trans', 'sugars', 'protein']);

function usRow(key, label, depth, style, ps) {
  const r = usAmount(key, ps[key]);
  const amount = withUnit(r, UNIT[key]);
  const text = key === 'addedSugars' ? `Includes ${amount} Added Sugars` : `${label} <span class="nf-amt">${amount}</span>`;
  const major = depth === 0 ? ' nf-major' : '';
  const dv = NO_DV.has(key) ? '' : `<b class="nf-dv">${pct(key, ps[key])}</b>`;
  const labelHtml = style === 'italic' ? `<i>${text}</i>` : text;
  return `<li class="nf-row nf-d${depth}${major}"><span>${labelHtml}</span>${dv}</li>`;
}

/** US panel, standard (vertical) style. */
function usStandard(doc, c) {
  const ps = c.perServing;
  const cal = usAmount('kcal', ps.kcal);
  return `<section class="nf nf-us nf-standard" aria-label="Nutrition Facts, US format">
<h2 class="nf-title">Nutrition Facts</h2>
<p class="nf-servings">${servingsLine(c.servings)}</p>
<p class="nf-size"><b>Serving size</b> <b>${servingText(doc, c.servingGrams)}</b></p>
<div class="nf-bar nf-bar-xl"></div>
<p class="nf-per">Amount per serving</p>
<p class="nf-cal"><b>Calories</b> <b>${g(cal)}</b></p>
<div class="nf-bar nf-bar-m"></div>
<p class="nf-dvhead">% Daily Value*</p>
<ul class="nf-rows">${US_MAIN.map(([k, l, d, s]) => usRow(k, l, d, s, ps)).join('')}</ul>
<div class="nf-bar nf-bar-xl"></div>
<ul class="nf-rows nf-micro">${US_MICRO.map(([k, l, u]) => `<li class="nf-row"><span>${l} <span class="nf-amt">${withUnit(usAmount(k, ps[k]), u)}</span></span><b class="nf-dv">${pct(k, ps[k])}</b></li>`).join('')}</ul>
<div class="nf-bar nf-bar-m"></div>
<p class="nf-foot">${DV_NOTE}</p>
</section>`;
}

/** US panel, tabular (wide) style: the nutrients in two columns. */
function usTabular(doc, c) {
  const ps = c.perServing;
  const cal = usAmount('kcal', ps.kcal);
  const half = Math.ceil(US_MAIN.length / 2);
  const col = (rows) => `<ul class="nf-rows">${rows.map(([k, l, d, s]) => usRow(k, l, d, s, ps)).join('')}</ul>`;
  const micro = US_MICRO.map(([k, l, u]) => `<li class="nf-row"><span>${l} <span class="nf-amt">${withUnit(usAmount(k, ps[k]), u)}</span></span><b class="nf-dv">${pct(k, ps[k])}</b></li>`).join('');
  return `<section class="nf nf-us nf-tabular" aria-label="Nutrition Facts, US tabular format">
<div class="nf-tab-head">
<h2 class="nf-title">Nutrition Facts</h2>
<div><p class="nf-servings">${servingsLine(c.servings)}</p><p class="nf-size"><b>Serving size</b> <b>${servingText(doc, c.servingGrams)}</b></p></div>
<p class="nf-cal"><span class="nf-per">Amount per serving</span><b>Calories</b> <b>${g(cal)}</b></p>
</div>
<div class="nf-bar nf-bar-xl"></div>
<p class="nf-dvhead">% Daily Value*</p>
<div class="nf-cols">${col(US_MAIN.slice(0, half))}${col(US_MAIN.slice(half))}</div>
<div class="nf-bar nf-bar-m"></div>
<ul class="nf-rows nf-micro nf-cols4">${micro}</ul>
<div class="nf-bar nf-bar-m"></div>
<p class="nf-foot">${DV_NOTE}</p>
</section>`;
}

/** US panel, linear style: one run-in paragraph. */
function usLinear(doc, c) {
  const ps = c.perServing;
  const parts = [];
  for (const [k, l] of US_MAIN) {
    const amount = withUnit(usAmount(k, ps[k]), UNIT[k]);
    const dv = NO_DV.has(k) ? '' : ` (${pct(k, ps[k])} DV)`;
    parts.push(`${k === 'addedSugars' ? `Includes ${amount} Added Sugars` : `${l} ${amount}`}${dv}`);
  }
  for (const [k, l, u] of US_MICRO) parts.push(`${l} ${withUnit(usAmount(k, ps[k]), u)} (${pct(k, ps[k])} DV)`);
  return `<section class="nf nf-us nf-linear" aria-label="Nutrition Facts, US linear format">
<p><b>Nutrition Facts</b> ${servingsLine(c.servings)}, <b>Serving size</b> ${servingText(doc, c.servingGrams)}. <b>Amount per serving: Calories ${g(usAmount('kcal', ps.kcal))}</b>; ${parts.join(', ')}.</p>
<p class="nf-foot">${DV_NOTE}</p>
</section>`;
}

export function usPanel(doc, c, style = 'standard') {
  if (style === 'tabular') return usTabular(doc, c);
  if (style === 'linear') return usLinear(doc, c);
  return usStandard(doc, c);
}

const EU_ROWS = [
  ['energy', 'Energy', 0],
  ['fat', 'Fat', 0, 'g'],
  ['saturates', 'of which saturates', 1, 'g'],
  ['carbs', 'Carbohydrate', 0, 'g'],
  ['sugars', 'of which sugars', 1, 'g'],
  ['fiber', 'Fibre', 0, 'g'],
  ['protein', 'Protein', 0, 'g'],
  ['salt', 'Salt', 0, 'g'],
];

function euCell(key, unit, values) {
  if (key === 'energy') {
    const kj = euAmount('kj', values.kj);
    const kcal = euAmount('kcal', values.kcal);
    return kj.value === null ? '–' : `${kj.text} kJ<br>${kcal.text} kcal`;
  }
  const r = euAmount(key, values[key]);
  return r.value === null ? '–' : `${r.text} ${unit}`;
}

/** EU table: per 100 g and per portion. */
export function euPanel(doc, c) {
  const portion = `${Math.round(c.servingGrams * 10) / 10} g`;
  const rows = EU_ROWS.map(([k, l, d, u]) => `<tr class="eu-d${d}"><th scope="row">${l}</th><td>${euCell(k, u, c.per100)}</td><td>${euCell(k, u, c.perServing)}</td></tr>`).join('');
  return `<section class="nf nf-eu" aria-label="Nutrition information, EU format">
<h2 class="nf-title">Nutrition information</h2>
<table><thead><tr><th scope="col">Typical values</th><th scope="col">Per 100 g</th><th scope="col">Per portion<br>(${portion})</th></tr></thead><tbody>${rows}</tbody></table>
<p class="nf-foot">Portion: ${servingText(doc, c.servingGrams)}. ${esc(String(c.servings))} ${c.servings === 1 ? 'portion' : 'portions'} in the recipe.</p>
</section>`;
}
