// Render a recipe document to one self-contained HTML file.
// The sheet (themed) holds the title, the label panels (regulated look, every theme),
// the ingredient list and the allergen line. A small inline script shrinks the text
// until it fits the page (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { compute, byWeight, allergenList } from './compute.mjs';
import { usPanel, euPanel, US_STYLES, DISCLAIMER } from './panels.mjs';

const SANS = '"Helvetica Neue",Helvetica,Arial,"Liberation Sans","Noto Sans","Noto Sans Arabic","Noto Sans JP",sans-serif';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#e6e6e2;min-height:100vh;display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
.card{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  font-size:calc(var(--k) * var(--scale, 1) * 11.5pt);box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 36px rgba(0,0,0,.14);overflow-wrap:anywhere}
.card-head{flex:none}
.card-body{flex:1 1 auto;min-height:0;overflow:hidden}
.card-foot{flex:none}
.panels{display:grid;gap:2em;align-items:start;justify-content:start;direction:ltr}
.panels.two{grid-template-columns:22em 1fr}
.nf-eu tbody th,.nf-eu thead th{white-space:nowrap}
.nf-tabular .nf-size{justify-content:flex-start}
.notes{margin-top:2em}
.notes p+p{margin-top:.7em}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}

/* The panels: the same in every theme. */
.nf{background:#fff;color:#000;font-family:${SANS};line-height:1.2;direction:ltr;text-align:left;font-variant-numeric:tabular-nums}
.nf p,.nf ul{margin:0}
.nf ul{list-style:none}
.nf-us{border:.14em solid #000;padding:.4em .6em .5em;max-width:22em}
.nf-title{font-size:2.3em;font-weight:900;letter-spacing:-.025em;line-height:1}
.nf-servings{font-size:1em;margin-top:.2em}
.nf-size{display:flex;justify-content:space-between;gap:.6em;font-size:1em;font-weight:800;padding-bottom:.25em}
.nf-bar{background:#000}
.nf-bar-xl{height:.6em}
.nf-bar-m{height:.3em}
.nf-per{font-size:.82em;font-weight:800;margin-top:.25em}
.nf-cal{display:flex;justify-content:space-between;align-items:flex-end;font-weight:900;font-size:2em;line-height:1.05;padding-bottom:.1em}
.nf-cal b:last-child{font-size:1.45em}
.nf-dvhead{text-align:right;font-weight:800;font-size:.82em;padding:.2em 0 .1em;border-bottom:.05em solid #000}
.nf-row{display:flex;justify-content:space-between;gap:.6em;border-top:.05em solid #000;padding:.14em 0;font-size:.95em}
.nf-rows li:first-child{border-top:0}
.nf-major{font-weight:800}
.nf-amt{font-weight:400}
.nf-d1{padding-inline-start:1.2em}
.nf-d2{padding-inline-start:2.4em}
.nf-micro .nf-row{font-weight:400}
.nf-dv{font-weight:800}
.nf-foot{font-size:.7em;line-height:1.3;margin-top:.35em}
.nf-tabular{max-width:none}
.nf-tab-head{display:grid;grid-template-columns:auto 1fr auto;gap:1.6em;align-items:end;padding-bottom:.35em}
.nf-tab-head .nf-cal{display:block;font-size:1.5em;text-align:right}
.nf-tab-head .nf-cal b:last-child{font-size:1.4em}
.nf-tab-head .nf-per{display:block;font-size:.55em}
.nf-cols{display:grid;grid-template-columns:1fr 1fr;column-gap:2em}
.nf-cols4{display:grid;grid-template-columns:repeat(4,1fr);column-gap:1.2em}
.nf-cols4 .nf-row{border-top:0}
.nf-linear{max-width:none;padding:.5em .7em;font-size:.95em;line-height:1.35}
.nf-linear p+p{margin-top:.35em}
.nf-eu{border:.14em solid #000;padding:.5em .6em .55em}
.nf-eu .nf-title{font-size:1.7em;margin-bottom:.35em}
.nf-eu table{width:100%;border-collapse:collapse;font-size:.95em}
.nf-eu th,.nf-eu td{border:.06em solid #000;padding:.28em .45em;vertical-align:top}
.nf-eu thead th{font-weight:800;text-align:left;background:#fff}
.nf-eu thead th+th{text-align:right}
.nf-eu tbody th{text-align:left;font-weight:800}
.nf-eu .eu-d1 th{font-weight:400;padding-inline-start:1.6em}
.nf-eu td{text-align:right;white-space:nowrap}
.notes .ing,.notes .allergen{line-height:1.45}
@media print{
  html,body{width:var(--page-w);height:var(--page-h)}
  body{background:none;padding:0;display:block;min-height:0}
  .card{box-shadow:none}
}`;

// Shrink the sheet text in small steps until the body fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function over(b){return b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1;}function fit(){var bad=0;document.querySelectorAll('.card').forEach(function(c){var b=c.querySelector('.card-body');var s=1.3;c.style.setProperty('--scale',String(s));while(b&&over(b)&&s>0.56){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(b&&over(b))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function pickUs(id) {
  if (!US_STYLES.includes(id)) throw new Error(`unknown US style "${id}"; use one of: ${US_STYLES.join(', ')}`);
  return id;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** The ingredient line, heaviest first. An ingredient that carries an allergen is bold. */
function ingredientLine(doc) {
  const items = byWeight(doc.ingredients).map((i) => {
    const name = `<bdi>${esc(i.name.trim())}</bdi>`;
    return i.allergens && i.allergens.length ? `<b>${name}</b>` : name;
  });
  return `<p class="ing"><b><bdi>Ingredients:</bdi></b> ${items.join(', ')}.</p>`;
}

function allergenLine(doc) {
  const list = allergenList(doc);
  if (!list.length) return '';
  return `<p class="allergen"><b><bdi>Contains:</bdi> ${list.map((a) => `<bdi>${esc(a)}</bdi>`).join(', ')}.</b></p>`;
}

/** One sheet. Every user string is escaped here, in the panels or in the helpers. */
function sheet(doc, theme, paper, opts) {
  const k = (paper.w / 210).toFixed(4);
  const c = compute(doc);
  const labels = opts.labels || doc.labels || ['us', 'eu'];
  const usStyle = pickUs(opts.usStyle || doc.usStyle || 'standard');
  const panels = [];
  if (labels.includes('us')) panels.push(usPanel(doc, c, usStyle));
  if (labels.includes('eu')) panels.push(euPanel(doc, c));
  const two = panels.length === 2 && usStyle === 'standard';
  const w = Math.round(c.totalGrams * 10) / 10;
  const kicker = `Nutrition label · ${doc.servings} ${doc.servings === 1 ? 'serving' : 'servings'} · ${w} g`;
  return `<article class="card theme-${theme.id}" style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${k}">
<header class="card-head"><p class="card-kicker"><bdi>${esc(kicker)}</bdi></p><h1 class="card-title" dir="auto">${esc(doc.name)}</h1>${doc.description ? `<p class="card-desc" dir="auto">${esc(doc.description)}</p>` : ''}</header>
<div class="card-body">
<div class="panels${two ? ' two' : ''}">${panels.join('\n')}</div>
<div class="notes">${ingredientLine(doc)}${allergenLine(doc)}</div>
</div>
<footer class="card-foot"><bdi>${DISCLAIMER}</bdi></footer>
</article>`;
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.name)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready sheet. Options override the document's theme, paper, labels and US style. */
export function renderCard(doc, { theme, paper, webfonts = true, usStyle, labels } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return page({ doc, themes: [t], paper: p, body: sheet(doc, t, p, { usStyle, labels }), webfonts });
}

/** Render the same sheet in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true, usStyle, labels } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const body = list
    .map((t) => `<figure class="preview">${sheet(doc, t, p, { usStyle, labels })}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts });
}
