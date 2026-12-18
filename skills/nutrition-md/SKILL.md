---
name: nutrition-md
description: "Turn a recipe, its servings and its ingredients with the nutrient values the user supplies into a nutrition facts label: a US panel (standard, tabular or linear), an EU table (per 100 g and per portion), an ingredient list in descending weight order and a bold allergen line, as one print-ready HTML sheet. Use when the user wants a nutrition label, nutrition facts panel, EU nutrition table or allergen line for a recipe or a food product."
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/nutrition-md/
  repository: https://github.com/isatimur/nutrition-md
---

# nutrition-md

Turn a recipe and its ingredients into a nutrition label. The output is one HTML file the user opens and prints, or saves as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/nutrition-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/nutrition-md.mjs" help`. In a clone of the repository, `node cli/nutrition-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/nutrition-md.mjs`.

## Rules

- **The user's values only.** Every nutrient value comes from the user: a lab report, a supplier sheet or their own database. Never look up, estimate or invent one. If a value is missing, ask for it.
- **Computed, not claimed.** The engine sums the values, divides by servings, rounds by the rules of each format and computes %DV from a cited table. The label says: "Computed from the values you supplied. Check local rules before commercial use." Repeat that caution when you report back.
- **Allergens come from the user.** Print only the allergens the user names.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's notes.
- **The user's language.** Write names in it and set `lang`. Arabic, Hebrew, Persian and Urdu read right to left. The panel wording stays in English, as the formats require.

## Workflow

### 1. Collect the recipe

Ask in one message for what you do not have yet: the recipe name, the number of servings, the serving size (a household measure and its weight in grams), and for each ingredient its weight in grams and its nutrient values per 100 g. Every ingredient needs `kcal`, `fat`, `carbs` and `protein`. The other nutrients are in [references/schema.md](references/schema.md). Ask for allergens too.

If the user says "no questions" and gives no values, stop and say which values you need. Do not fill them in.

Done when: every ingredient has a weight and the four required values, all from the user.

### 2. Write the JSON

Write `recipe.json` next to the user's notes.

```json
{
  "name": "Avocado Tomato Salad",
  "servings": 2,
  "servingSize": { "label": "1 bowl", "grams": 236 },
  "allergens": [],
  "ingredients": [
    { "name": "Avocado", "grams": 150, "per100g": { "kcal": 160, "fat": 14.7, "carbs": 8.5, "protein": 2 } }
  ]
}
```

Done when: the file holds the user's values and nothing else.

### 3. Validate

```bash
node "ENGINE" validate recipe.json
```

Fix every error. Read each warning to the user: a warning means a value looks doubtful, such as saturates above fat.

Done when: validate reports no errors, and you have told the user each warning.

### 4. Check the numbers

```bash
node "ENGINE" compute recipe.json
```

This prints the unrounded totals, per 100 g and per serving. A `null` means an ingredient left that nutrient out; the label shows a dash. Ask the user for the missing value, or say that the dash stays.

Done when: the totals match what the user expects, or the user accepted the dashes.

### 5. Show the themes

Skip this when the user named a theme. Otherwise render every theme side by side and ask the user to pick one. See [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview recipe.json --out recipe-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 6. Render and open

```bash
node "ENGINE" render recipe.json --theme fresh --paper a4 --us standard --labels us,eu --out label.html
```

`--us` is `standard`, `tabular` or `linear`. `--labels us` or `--labels eu` prints one panel. Open `label.html`. To print: margins "None", "Background graphics" on, scale 100%. `node "ENGINE" pdf label.html --out label.pdf` writes a PDF when Playwright is installed.

Done when: `label.html` exists and is open for the user.

## Report back

Tell the user the output path, the theme, the paper, the warnings, and the caution to check local rules before commercial use. Keep it short.

## Troubleshooting

- **A dash shows in the panel.** An ingredient has no value for that nutrient. Ask the user for it.
- **Servings times serving size does not match the recipe weight.** Check `servings`, `servingSize.grams` or set `totalGrams` for the weight after cooking.
- **Fonts look plain offline.** Themes load Google Fonts. `--no-webfonts` skips the link.

## Related skills

When the job grows past nutrition-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/nutrition-md.

- `recipe-md`, when the dish also needs a recipe card: `/plugin install recipe-md@artifacts`
- `label-md`, when the label goes onto jars or packaging: `/plugin install label-md@artifacts`
- `menu-md`, when the dishes go onto a restaurant menu: `/plugin install menu-md@artifacts`
