// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import rail from './rail.mjs';
import enamel from './enamel.mjs';
import harbour from './harbour.mjs';
import village from './village.mjs';
import classroom from './class.mjs';

export const THEMES = Object.fromEntries([rail, enamel, harbour, village, classroom].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'rail';
