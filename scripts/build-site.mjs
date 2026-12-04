// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 a screenshot of the showcase example for each theme
//   site/shots/sizes.json                  the pixel size of each shot, for the <img> width and height
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDoc } from '../skills/timetable-md/scripts/lib/render.mjs';
import { readDocument } from '../skills/timetable-md/scripts/lib/load.mjs';
import { validate } from '../skills/timetable-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/timetable-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/timetable-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

// The example that shows each theme best, and the format it is shot in.
const SHOWCASE = {
  rail: { example: 'kestrel-peak-rack-railway' },
  enamel: { example: 'flower-valley-tram' },
  harbour: { example: 'selkie-island-ferry' },
  village: { example: 'lanterndown-village-loop' },
  class: { example: 'brindle-hill-year-8' },
};

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.(ya?ml|json)$/.test(f)).sort();
const docs = new Map();
const pages = [];
for (const file of examples) {
  const name = file.replace(/\.(ya?ml|json)$/, '');
  const doc = readDocument(path.join(root, 'examples', file));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs.set(name, doc);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderDoc(doc, { theme }));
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
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.5 });
  const sizes = {};
  for (const theme of THEME_IDS) {
    const p = pages.find((x) => x.theme === theme && x.name === SHOWCASE[theme].example);
    await openCard(page, p.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: the type does not fit`);
    const target = path.join(shotDir, `${theme}.jpg`);
    const sheet = await page.$('.sheet');
    await sheet.screenshot({ path: target, type: 'jpeg', quality: 84 });
    const box = await sheet.boundingBox();
    sizes[theme] = { width: Math.round(box.width * 1.5), height: Math.round(box.height * 1.5) };
    console.log(`shot site/shots/${theme}.jpg ${sizes[theme].width}x${sizes[theme].height}`);
  }
  writeFileSync(path.join(shotDir, 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n');
  await browser.close();
}
