# Recipe JSON

One recipe is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `name` | yes | text, 120 characters | The recipe name. |
| `servings` | yes | number above 0 | Servings in the whole recipe. |
| `ingredients` | yes | list, 1 to 60 | See below. |
| `description` | no | text, 300 characters | One or two lines under the title. |
| `servingSize` | no | `{ "label", "grams" }` | Household measure and its weight. Default: recipe weight divided by servings. |
| `totalGrams` | no | number | Weight of the finished recipe, when it differs from the ingredient total. |
| `allergens` | no | list of text, 14 | Allergens for the whole recipe, printed in bold. |
| `labels` | no | `["us","eu"]` | Which panels to print. Default both. |
| `usStyle` | no | `standard`, `tabular`, `linear` | US panel style. Default `standard`. |
| `theme` | no | see [themes.md](themes.md) | Default `fresh`. |
| `paper` | no | `a4` or `letter` | Default `a4`. |
| `lang` | no | language tag | Default `en`. |

## Ingredient

| Field | Required | What it holds |
| --- | --- | --- |
| `name` | yes | Up to 80 characters. |
| `grams` | yes | Weight in the recipe. |
| `per100g` | yes | Nutrient values for 100 g. |
| `allergens` | no | Allergens in this ingredient. The ingredient prints in bold. |

## `per100g` keys

Required: `kcal`, `fat` (g), `carbs` (g), `protein` (g).

Optional: `kj`, `saturates` (g), `trans` (g), `cholesterol` (mg), `sodium` (mg), `fiber` (g), `sugars` (g), `addedSugars` (g), `vitaminD` (mcg), `calcium` (mg), `iron` (mg), `potassium` (mg).

A nutrient that any ingredient leaves out shows as a dash in the total. Give `0` when the value is zero. The engine never fills a gap.

## What the engine computes

- Total weight, per 100 g and per serving, from the values above.
- US rounding by FDA 21 CFR 101.9(c). %DV from the FDA Daily Values table, using the unrounded amount.
- EU: energy in kJ (kcal x 4.184 unless you give `kj`) and kcal in whole numbers; fat, saturates, carbohydrate, sugars, fibre and protein to 0.1 g below 10 g and in whole grams from 10 g, "<0.5" below half a gram; salt is sodium x 2.5, to 0.01 g below 1 g.
- The ingredient list, heaviest first.

Computed from the values you supplied. Check local rules before commercial use.
