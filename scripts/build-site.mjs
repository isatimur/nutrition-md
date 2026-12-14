// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 a screenshot of the first example per theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCard } from '../skills/nutrition-md/scripts/lib/render.mjs';
import { validate } from '../skills/nutrition-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/nutrition-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/nutrition-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderCard(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  const first = path.basename(examples[0], '.json');
  const shoot = async (page, open, out, target) => {
    await open(out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${out}: the text does not fit the page`);
    await (await page.$('.card')).screenshot({ path: target, type: 'jpeg', quality: 82 });
    console.log(`shot ${path.relative(root, target)}`);
  };
  await withBrowser(async ({ page, open }) => {
    // The first example in every theme: the themes gallery.
    for (const p of pages.filter((x) => x.name === first)) await shoot(page, open, p.out, path.join(shotDir, `${p.theme}.jpg`));
    // Every example in the theme its own file names: the examples gallery.
    for (const file of examples) {
      const name = path.basename(file, '.json');
      const own = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8')).theme || 'fresh';
      await shoot(page, open, path.join(exDir, `${name}-${own}.html`), path.join(shotDir, `ex-${name}.jpg`));
    }
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
}
