// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.
// A theme styles the sheet only. The label panels keep their regulated look.

import fresh from './fresh.mjs';
import farmstand from './farmstand.mjs';
import lab from './lab.mjs';
import bistro from './bistro.mjs';
import pantry from './pantry.mjs';

export const THEMES = Object.fromEntries([fresh, farmstand, lab, bistro, pantry].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'fresh';
