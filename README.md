# nutrition-md

[![CI](https://github.com/isatimur/nutrition-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/nutrition-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/nutrition-md)](https://github.com/isatimur/nutrition-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/nutrition-md/)

Give your agent a recipe and its ingredients, get a nutrition facts label.

![A printed sheet titled Avocado Tomato Salad with a US Nutrition Facts panel and an EU nutrition table](site/shots/fresh.jpg)

nutrition-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/nutrition-md/

Computed from the values you supplied. Check local rules before commercial use.

## What it does

- Takes a recipe name, servings, a serving size and ingredients with the nutrient values you supply per 100 g.
- Prints a US panel (standard, tabular or linear), an EU table (per 100 g and per portion), the ingredient list heaviest first, and a bold allergen line.
- Only computes from your values: sums, per serving, %DV from the FDA Daily Values table, and the rounding rules of each format. It never looks up or invents a nutrient.
- Shows a dash, not a zero, when an ingredient leaves a nutrient out.
- Ships five themes for the sheet around the label. The panel keeps its regulated look.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

The nutrient values in [examples/](examples/) are illustrative. They are not food data.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/nutrition-md
/plugin install nutrition-md@nutrition-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/nutrition-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/nutrition-md render recipe.json --out label.html
```

## Ask your agent

> Make a nutrition label for my avocado tomato salad. Two bowls. Here are the numbers per 100 g for each ingredient.

The skill will:

1. Ask for each ingredient's weight and its values per 100 g.
2. Write a small JSON file next to your notes.
3. Validate it and show every warning.
4. Show the sheet in every theme, so you can pick one.
5. Render the page and open it for you to print.

## Themes

| | | |
| --- | --- | --- |
| ![Fresh](site/shots/fresh.jpg) **fresh**: serif title, lime stroke | ![Farmstand](site/shots/farmstand.jpg) **farmstand**: kraft paper, red stamp | ![Lab](site/shots/lab.jpg) **lab**: graph paper, monospace |
| ![Bistro](site/shots/bistro.jpg) **bistro**: deep green, gold rule | ![Pantry](site/shots/pantry.jpg) **pantry**: blue gingham | |

More in [skills/nutrition-md/references/themes.md](skills/nutrition-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/nutrition-md.mjs <command>`.

```text
nutrition-md validate <recipe.json>
nutrition-md render   <recipe.json> [--theme fresh|farmstand|lab|bistro|pantry] [--paper a4|letter] [--us standard|tabular|linear] [--labels us,eu] [--out label.html]
nutrition-md preview  <recipe.json> [--themes a,b] [--out previews.html]
nutrition-md compute  <recipe.json>
nutrition-md pdf      <label.html> [--out label.pdf]    # only when Playwright is installed
nutrition-md themes
```

The input format is in [skills/nutrition-md/references/schema.md](skills/nutrition-md/references/schema.md) and [schema/nutrition-md.schema.json](schema/nutrition-md.schema.json).

## Rounding and sources

- US: FDA 21 CFR 101.9(c), as amended by the 2016 labelling rule. %DV uses the FDA Daily Values and the unrounded amount.
- EU: Regulation (EU) 1169/2011 with the usual Commission rounding guidance. Salt is sodium x 2.5.
- Tests pin each rule: `test/rounding.test.mjs`.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, rounding, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
