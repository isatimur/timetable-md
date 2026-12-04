// Prove the print layout: render every example in every theme on every paper,
// print each to PDF in Chromium, and check the page count and that the type fits.
//   sheet   a route sheet flows onto at most one page per timetable; a week grid is exactly one page
//   pocket  exactly the sideways sheets the panels need (three panels per sheet)
// Route examples are also printed as a pocket fold-out.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderDoc, pocketPageCount } from '../skills/timetable-md/scripts/lib/render.mjs';
import { readDocument } from '../skills/timetable-md/scripts/lib/load.mjs';
import { normalize } from '../skills/timetable-md/scripts/lib/model.mjs';
import { PAPER_IDS } from '../skills/timetable-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/timetable-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the type too far to read.
const MIN_SCALE = 0.7;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.(ya?ml|json)$/.test(f)).sort();
if (!examples.length) throw new Error('no examples to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = readDocument(path.join(root, 'examples', file));
  const { errors, model } = normalize(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const formats = model.mode === 'week' ? ['sheet'] : ['sheet', 'pocket'];
  for (const format of formats) {
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        const name = `${file.replace(/\.(ya?ml|json)$/, '')}-${format}-${theme}-${paper}`;
        const html = path.join(outDir, `${name}.html`);
        const opts = { theme, paper, format };
        writeFileSync(html, renderDoc(doc, opts));
        await openCard(page, html);
        await page.emulateMedia({ media: 'print' });
        await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
        const fit = await page.evaluate(() => ({ fit: document.documentElement.dataset.fit, min: Number(document.documentElement.dataset.minScale || 0) }));
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        let want;
        let pagesOk;
        if (format === 'pocket') {
          want = `${pocketPageCount(doc, opts)}`;
          pagesOk = pages === Number(want);
        } else if (model.mode === 'week') {
          want = '1';
          pagesOk = pages === 1;
        } else {
          want = `1 to ${model.tables.length}`;
          pagesOk = pages >= 1 && pages <= model.tables.length;
        }
        const ok = pagesOk && fit.fit === 'ok' && fit.min >= MIN_SCALE;
        total++;
        if (!ok) failures++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'} (want ${want}), fit=${fit.fit}, min scale=${fit.min}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on the expected pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
