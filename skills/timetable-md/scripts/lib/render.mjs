// Render a timetable document to one self-contained HTML file.
// Three layouts share one shell: a printed sheet (route), a pocket fold-out
// (route, three panels on one sheet) and a week grid (classes).
// The output is print-ready: @page matches the paper, and a small inline script
// shrinks type until each box fits (data-fit="ok" on <html>).

import { esc } from './text.mjs';
import { pageSize } from './papers.mjs';
import { normalize } from './model.mjs';
import { formatTime } from './time.mjs';
import { labelsFor, fill } from './labels.mjs';
import { THEMES, THEME_IDS } from '../themes/index.mjs';

export const MARGIN_MM = 10;
const POCKET_PANELS = 3;

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dcdad4;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:36px;padding:36px 16px}
ol,ul{list-style:none}
.sheet{--ink:#14161a;--paper:#fff;--accent:#c4161c;--muted:#666a72;--rule:#d9dbe0;--line:var(--accent);--band:#f4f5f7;--lw:.34em;
  position:relative;flex:none;width:var(--sw);min-height:var(--sh);padding:var(--m);display:flex;flex-direction:column;
  font-size:10pt;line-height:1.25;color:var(--ink);background:var(--paper);overflow-wrap:anywhere;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.16)}
.sheet.wk{height:var(--sh)}
.fitbox{font-size:calc(1em * var(--scale,1))}
.hd{flex:none}
.title{font-weight:700}
.dot{display:block;flex:none;width:var(--ds,.95em);height:var(--ds,.95em);border-radius:50%;background:var(--paper);border:.2em solid var(--line);z-index:1}
.ic{--ds:1.3em}
.fn{font-size:.62em;font-weight:700;vertical-align:super;line-height:0;margin-inline-start:.18em;letter-spacing:.02em}
/* line diagram, across */
.strip{display:flex;position:relative;margin-top:1.3em}
.strip .st{flex:1 1 0;min-width:0;position:relative;padding:1.75em .2em 0;text-align:center;font-size:.8em;line-height:1.15}
.strip .st::before{content:"";position:absolute;top:.55em;inset-inline:0;height:var(--lw);margin-top:calc(var(--lw) / -2);background:var(--line)}
.strip .st:first-child::before{inset-inline-start:50%}
.strip .st:last-child::before{inset-inline-end:50%}
.strip .st .dot{position:absolute;left:50%;top:.55em;margin:calc(var(--ds,.95em) / -2) 0 0 calc(var(--ds,.95em) / -2)}
.strip .conn{display:block;margin-top:.25em;font-size:.86em;color:var(--muted)}
.strip.dense .st{font-size:.68em}
.strip.loop{padding-top:1.1em}
.strip.loop::before{content:"";position:absolute;top:0;inset-inline:calc(50% / var(--n));height:1.1em;border:var(--lw) solid var(--line);border-bottom:0;border-radius:1em 1em 0 0;opacity:.9}
/* line diagram, down */
.strip.v{flex-direction:column;margin-top:1em}
.strip.v .st{display:flex;align-items:center;flex-wrap:wrap;gap:0 .75em;padding:.62em 0;text-align:start;font-size:1em}
.strip.v .st::before{inset-inline:auto;inset-inline-start:calc(var(--ds,.95em) / 2);top:0;bottom:0;width:var(--lw);height:auto;margin:0 0 0 calc(var(--lw) / -2)}
.strip.v .st:first-child::before{top:50%;inset-inline-start:calc(var(--ds,.95em) / 2)}
.strip.v .st:last-child::before{bottom:50%;inset-inline-end:auto}
.strip.v .st .dot{position:relative;left:auto;top:auto;margin:0}
.strip.v .st .nm{flex:1 1 0;min-width:0}
.strip.v .conn{flex-basis:100%;margin:0 0 0 calc(var(--ds,.95em) + .75em);font-size:.8em}
.strip.v.loop{padding-top:0}
.strip.v.loop::before{display:none}
/* the table */
.tbl{break-inside:avoid;margin-top:1.4em}
.tbl:first-of-type{margin-top:.4em}
.tbl-hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:.1em .9em;margin-bottom:.55em}
.tbl-name{font-size:1.25em;line-height:1.15}
.tbl-days,.tbl-dir,.tbl-part{font-size:.9em;color:var(--muted)}
.tt-wrap{overflow:hidden}
.tt{border-collapse:separate;border-spacing:0;font-variant-numeric:tabular-nums lining-nums}
.tt{width:100%}
.tt thead th{padding-block:.2em}
.tt th,.tt td{padding:.3em .62em;font-weight:400}
.tt .stop{position:relative;text-align:start;white-space:nowrap;padding-inline:2.1em 1.3em}
.tt .stop::before{content:"";position:absolute;inset-inline-start:.78em;top:0;bottom:0;width:var(--lw);margin-inline-start:calc(var(--lw) / -2);background:var(--line)}
.tt tbody tr:first-child .stop::before{top:50%}
.tt tbody tr:last-child .stop::before{bottom:50%}
.tt .stop .dot{position:absolute;inset-inline-start:.78em;top:50%;margin-top:calc(var(--ds,.95em) / -2);margin-inline-start:calc(var(--ds,.95em) / -2)}
.tt .stop .conn{margin-inline-start:.7em;font-size:.78em;color:var(--muted)}
.tt .corner,.tt .stop{width:1%}
.tt thead th{text-align:center;font-size:.8em;white-space:nowrap}
.tt td.t{text-align:center;white-space:nowrap;direction:ltr;unicode-bidi:isolate}
.tt td.t.none{color:var(--muted)}
.tt td.t.pm .v{font-weight:700}
.tt td.every{text-align:center;padding:.5em .15em;width:2.6em}
.tt td.every span{display:inline-block;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;font-size:.78em;letter-spacing:.03em}
/* notes, footer */
.notes{margin-top:1.5em;font-size:.82em;break-inside:avoid}
.notes h3{font-size:1em;margin-bottom:.45em}
.notes ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(17em,1fr));gap:.35em 1.8em}
.notes li{display:flex;gap:.6em;align-items:baseline}
.notes .key{font-weight:700;min-width:.7em;text-align:center}
.ft{margin-top:auto;padding-top:1.4em;font-size:.82em;color:var(--muted)}
/* week grid */
.wk-fit{flex:1 1 auto;min-height:0;margin-top:1em;overflow:hidden}
.wk-grid{width:100%;height:100%;border-collapse:separate;border-spacing:0}
.wk-grid th,.wk-grid td{padding:.35em .55em;vertical-align:middle}
.wk-grid .day{text-align:center;white-space:nowrap}
.wk-grid .slot{white-space:nowrap;text-align:start}
.wk-grid .slot .lab{display:block;font-weight:700}
.wk-grid .slot .tm{display:block;font-size:.78em;font-variant-numeric:tabular-nums;color:var(--muted)}
.tone-0{--tone:var(--t0)}.tone-1{--tone:var(--t1)}.tone-2{--tone:var(--t2)}.tone-3{--tone:var(--t3)}.tone-4{--tone:var(--t4)}.tone-5{--tone:var(--t5)}.tone-6{--tone:var(--t6)}.tone-7{--tone:var(--t7)}
.wk-grid .les{text-align:center;background:var(--tone,var(--band))}
.wk-grid .les .sub{display:block;font-weight:700;line-height:1.15}
.wk-grid .les .det{display:block;font-size:.76em;opacity:.78;margin-top:.15em}
.wk-grid .brk-cell{text-align:center;letter-spacing:.08em;font-size:.82em}
.wk-grid .brk .slot{opacity:.8}
.wk-grid tr{break-inside:avoid}
.pm{font-weight:700}
/* pocket fold-out */
.sheet.pocket{display:grid;grid-template-columns:repeat(${POCKET_PANELS},1fr);padding:0;height:var(--sh);break-after:page;overflow:hidden}
.panel{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;padding:var(--pm);font-size:9pt}
.panel .strip.v{font-size:1.12em}
.panel .strip.v .st{padding:.95em 0}
.panel .tt th,.panel .tt td{padding-block:.62em}
.panel .fitbox{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.panel .tt-wrap{overflow:visible;font-size:.94em}
.panel .tt{width:100%}
.panel .ft{padding-top:1em}
.panel .tbl{margin-top:.8em}
.panel+.panel::before,.panel+.panel::after{content:"";position:absolute;inset-inline-start:0;width:0;height:3.5mm;border-inline-start:.25mm solid rgba(0,0,0,.45)}
.panel+.panel::before{top:0}
.panel+.panel::after{bottom:0}
.runs .st .min{flex:none;font-variant-numeric:tabular-nums lining-nums;font-weight:700;color:var(--muted)}
.contents{margin-top:1.2em;font-size:.9em}
.contents h3{font-size:.95em;margin-bottom:.4em}
.contents li{padding:.3em 0;border-top:.2mm solid var(--rule)}
.contents li strong{font-weight:700;display:block}
.contents li span{display:block;color:var(--muted)}
/* preview */
.previews{display:flex;flex-wrap:wrap;gap:30px;justify-content:center;align-items:flex-start}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .sheet{zoom:.42}
.preview .pages{display:flex;flex-direction:column;gap:30px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{background:none}
  body{padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;width:auto;min-height:0;padding:0}
  .sheet.wk{height:calc(var(--sh) - 2 * var(--m) - 1mm)}
  .sheet.pocket{width:var(--sw);height:var(--sh)}
  .sheet+.sheet{break-before:page}
}`;

// Shrink type in small steps until each [data-fit] box fits. "w" boxes must fit
// their width; "box" boxes must fit width and height. Runs again after web fonts
// load and before printing. Sets data-fit and data-min-scale on <html>.
const FIT_SCRIPT = `(function(){function fit(){var bad=0,min=1;document.querySelectorAll('body [data-fit]').forEach(function(el){var s=1;el.style.setProperty('--scale','1');function over(){return el.scrollWidth>el.clientWidth+1||(el.getAttribute('data-fit')==='box'&&el.scrollHeight>el.clientHeight+1);}while(over()&&s>0.5){s=Math.round((s-0.02)*100)/100;el.style.setProperty('--scale',String(s));}el.setAttribute('data-scale',String(s));if(s<min)min=s;if(over())bad++;});var d=document.documentElement;d.setAttribute('data-min-scale',String(min));d.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

// ------------------------------------------------------------------ pieces

const fnHtml = (letters) => (letters && letters.length ? `<sup class="fn">${esc(letters.join(','))}</sup>` : '');
const timeHtml = (min, clock) => {
  const t = formatTime(min, clock);
  return t.pm ? `<span class="pm">${t.text}</span>` : t.text;
};

/** The line diagram. vertical = a column for a pocket cover. */
function stripHtml(model, stops, { vertical = false } = {}) {
  let list = stops;
  if (model.loop && list.length > 2 && list.at(-1).name === list[0].name) list = list.slice(0, -1);
  const dense = list.length > 9 && !vertical ? ' dense' : '';
  const items = list
    .map(
      (s) =>
        `<li class="st${s.connects ? ' ic' : ''}"><i class="dot"></i><span class="nm" dir="auto">${esc(s.name)}</span>${s.connects ? `<span class="conn" dir="auto">${esc(s.connects)}</span>` : ''}</li>`,
    )
    .join('');
  return `<ol class="strip${vertical ? ' v' : ''}${model.loop ? ' loop' : ''}${dense}" style="--n:${list.length}">${items}</ol>`;
}

function headHtml(model, extra = '') {
  return `<header class="hd">${model.kicker ? `<p class="kicker" dir="auto">${esc(model.kicker)}</p>` : ''}<h1 class="title" dir="auto">${esc(model.title)}</h1>${extra}</header>`;
}

/** The notes (footnotes) list for a set of letters. */
function notesHtml(model, L, letters) {
  const list = [...letters].sort().filter((l) => model.notes[l]);
  if (!list.length) return '';
  return `<aside class="notes"><h3>${esc(L.notes)}</h3><ul>${list.map((l) => `<li><span class="key">${esc(l)}</span><span dir="auto">${esc(model.notes[l])}</span></li>`).join('')}</ul></aside>`;
}

const footHtml = (model) => (model.footer ? `<footer class="ft" dir="auto">${esc(model.footer)}</footer>` : '');

/** Letters used by one table, for the notes under it. */
function lettersOf(table, cols = table.cols) {
  const set = new Set(table.notes);
  for (const s of table.stops) s.notes.forEach((l) => set.add(l));
  for (const c of cols) {
    if (c.kind !== 'trip') continue;
    c.notes.forEach((l) => set.add(l));
    for (const cell of c.cells) cell?.notes.forEach((l) => set.add(l));
  }
  return set;
}

/** One table: stops down, trips across. cols may be a slice of table.cols (pocket). */
function tableHtml(model, table, cols, L) {
  const n = table.stops.length;
  // A header row appears only when a trip has a label. Footnotes on an unlabelled trip sit on its first time.
  const headed = cols.some((c) => c.kind === 'trip' && c.label);
  const wide = cols.length >= 9 ? ' wide' : '';
  let html = `<table class="tt${wide}">`;
  if (headed) {
    html += '<thead><tr><th class="corner"></th>';
    for (const c of cols) html += c.kind === 'every' ? '<th></th>' : `<th scope="col" dir="auto">${c.label ? esc(c.label) : ''}${fnHtml(c.notes)}</th>`;
    html += '</tr></thead>';
  }
  const firstCall = (c) => c.cells.findIndex(Boolean);
  html += '<tbody>';
  table.stops.forEach((stop, si) => {
    html += `<tr><th scope="row" class="stop${stop.connects ? ' ic' : ''}"><i class="dot"></i><span class="nm" dir="auto">${esc(stop.name)}</span>${fnHtml(stop.notes)}${stop.connects ? `<span class="conn" dir="auto">${esc(stop.connects)}</span>` : ''}</th>`;
    for (const c of cols) {
      if (c.kind === 'every') {
        if (si === 0) html += `<td class="every" rowspan="${n}"><span dir="auto">${esc(fill(L.every, { n: c.every }))} ${timeHtml(c.until, model.clock)}</span></td>`;
        continue;
      }
      const cell = c.cells[si];
      if (!cell) html += '<td class="t none"><span class="v">–</span></td>';
      else {
        const own = !headed && si === firstCall(c) ? [...new Set([...cell.notes, ...c.notes])] : cell.notes;
        html += `<td class="t${formatTime(cell.min, model.clock).pm ? ' pm' : ''}"><span class="v">${formatTime(cell.min, model.clock).text}</span>${fnHtml(own)}</td>`;
      }
    }
    html += '</tr>';
  });
  return `${html}</tbody></table>`;
}

function sectionHead(table, part, L) {
  return `<header class="tbl-hd"><h2 class="tbl-name" dir="auto">${esc(table.name)}${fnHtml(table.notes)}</h2>${table.days ? `<p class="tbl-days" dir="auto">${esc(table.days)}</p>` : ''}${table.direction ? `<p class="tbl-dir" dir="auto">${esc(table.direction)}</p>` : ''}${part ? `<p class="tbl-part">${esc(fill(L.part, part))}</p>` : ''}</header>`;
}

// ------------------------------------------------------------------- sheets

function routeSheet(model, cls, size, L) {
  const stops = model.stops.length ? model.stops : model.tables[0].stops;
  const all = new Set();
  const tables = model.tables
    .map((t) => {
      lettersOf(t).forEach((l) => all.add(l));
      return `<section class="tbl">${sectionHead(t, null, L)}<div class="tt-wrap fitbox" data-fit="w">${tableHtml(model, t, t.cols, L)}</div></section>`;
    })
    .join('\n');
  return `<article class="${cls}" style="--sw:${size.w}mm;--sh:${size.h}mm;--m:${MARGIN_MM}mm">
${headHtml(model, stripHtml(model, stops))}
${tables}
${notesHtml(model, L, all)}
${footHtml(model)}
</article>`;
}

/** Split a table's columns into panel-sized groups. A run (trip, every, trip) stays together. */
function chunkCols(cols, cap) {
  const groups = [];
  for (let i = 0; i < cols.length; i++) {
    if (cols[i + 1]?.kind === 'every' && cols[i + 2]) {
      groups.push(cols.slice(i, i + 3));
      i += 2;
    } else groups.push([cols[i]]);
  }
  // Pack greedily at a size limit.
  const pack = (limit) => {
    const chunks = [];
    let cur = [];
    for (const g of groups) {
      if (cur.length && cur.length + g.length > limit) {
        chunks.push(cur);
        cur = [];
      }
      cur.push(...g);
    }
    if (cur.length) chunks.push(cur);
    return chunks;
  };
  // Keep the fewest panels, then the smallest limit that still gives that count,
  // so the last panel is not left with a single column.
  const fewest = pack(cap).length;
  let limit = Math.max(cap, ...groups.map((g) => g.length));
  while (limit > 1 && pack(limit - 1).length === fewest) limit--;
  return pack(limit);
}

/** Minutes from the first stop to each stop, read off the first trip that calls at most stops. */
function runningTimes(table) {
  const trips = table.cols.filter((c) => c.kind === 'trip');
  let best = null;
  for (const c of trips) if (!best || c.cells.filter(Boolean).length > best.cells.filter(Boolean).length) best = c;
  if (!best || best.cells.filter(Boolean).length < 3) return null;
  const start = best.cells.find(Boolean).min;
  return best.cells.map((cell) => (cell ? cell.min - start : null));
}

/** The panels of a pocket fold-out, in reading order. */
export function pocketPanels(model) {
  const panels = [{ type: 'cover' }];
  for (const table of model.tables) {
    const longest = Math.max(0, ...table.stops.map((s) => [...s.name].length));
    const chunks = chunkCols(table.cols, longest > 12 ? 4 : 5);
    chunks.forEach((cols, i) => panels.push({ type: 'table', table, cols, part: chunks.length > 1 ? { i: i + 1, n: chunks.length } : null }));
  }
  // A spare slot carries the running times of the first table instead of sitting empty.
  if (panels.length % POCKET_PANELS) {
    const table = model.tables.find((t) => runningTimes(t));
    if (table) panels.push({ type: 'route', table, times: runningTimes(table) });
  }
  while (panels.length % POCKET_PANELS) panels.push({ type: 'blank' });
  return panels;
}

function pocketSheets(model, cls, size, L) {
  const panels = pocketPanels(model);
  const stops = model.stops.length ? model.stops : model.tables[0].stops;
  const html = panels.map((p) => {
    let inner = '';
    if (p.type === 'cover') {
      const contents = model.tables
        .map((t) => `<li><strong dir="auto">${esc(t.name)}</strong>${t.days ? `<span dir="auto">${esc(t.days)}</span>` : ''}${t.direction ? `<span dir="auto">${esc(t.direction)}</span>` : ''}</li>`)
        .join('');
      inner = `${headHtml(model, stripHtml(model, stops, { vertical: true }))}<div class="contents"><h3>${esc(L.contents)}</h3><ul>${contents}</ul></div>`;
    } else if (p.type === 'route') {
      const items = p.table.stops
        .map((s, i) => `<li class="st${s.connects ? ' ic' : ''}"><i class="dot"></i><span class="nm" dir="auto">${esc(s.name)}</span><span class="min">${p.times[i] === null ? '–' : p.times[i]}</span></li>`)
        .join('');
      inner = `<header class="tbl-hd"><h2 class="tbl-name" dir="auto">${esc(L.minutes)}</h2>${p.table.direction ? `<p class="tbl-dir" dir="auto">${esc(p.table.direction)}</p>` : ''}</header><ol class="strip v runs${model.loop ? ' loop' : ''}" style="--n:${p.table.stops.length}">${items}</ol>`;
    } else if (p.type === 'table') {
      inner = `<section class="tbl">${sectionHead(p.table, p.part, L)}<div class="tt-wrap">${tableHtml(model, p.table, p.cols, L)}</div></section>${notesHtml(model, L, lettersOf(p.table, p.cols))}`;
    }
    const foot = p.type === 'cover' ? footHtml(model) : '';
    return `<div class="panel ${p.type}">${p.type === 'blank' ? '' : `<div class="fitbox" data-fit="box">${inner}</div>`}${foot}</div>`;
  });
  const pages = [];
  for (let i = 0; i < html.length; i += POCKET_PANELS) {
    pages.push(`<article class="${cls}" style="--sw:${size.w}mm;--sh:${size.h}mm;--m:0mm;--pm:6.5mm">\n${html.slice(i, i + POCKET_PANELS).join('\n')}\n</article>`);
  }
  return pages.join('\n');
}

function weekSheet(model, cls, size, L) {
  const nd = model.days.length;
  let html = `<table class="wk-grid"><thead><tr><th class="corner"></th>${model.days.map((d) => `<th scope="col" class="day" dir="auto">${esc(d.short || d.name)}</th>`).join('')}</tr></thead><tbody>`;
  const slot = (row, withLabel = true) => {
    const tm = row.span ? `${timeHtml(row.span.start, model.clock)}${row.span.end === null ? '' : `–${timeHtml(row.span.end, model.clock)}`}` : '';
    return `<th scope="row" class="slot">${withLabel && row.label ? `<span class="lab" dir="auto">${esc(row.label)}</span>` : ''}${tm ? `<span class="tm">${tm}</span>` : ''}</th>`;
  };
  for (const row of model.rows) {
    if (row.kind === 'break') {
      html += `<tr class="brk">${slot(row, false)}<td class="brk-cell" colspan="${nd}" dir="auto">${esc(row.label)}</td></tr>`;
      continue;
    }
    html += `<tr class="per">${slot(row)}`;
    for (const c of row.cells) {
      if (c.kind === 'covered') continue;
      if (c.kind === 'free') html += '<td class="free"></td>';
      else {
        const det = [c.room, c.teacher].filter(Boolean);
        html += `<td class="les tone-${c.tone}"${c.span > 1 ? ` rowspan="${c.span}"` : ''}><span class="sub" dir="auto">${esc(c.subject)}</span>${det.length ? `<span class="det" dir="auto">${det.map(esc).join(' · ')}</span>` : ''}</td>`;
      }
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  return `<article class="${cls}" style="--sw:${size.w}mm;--sh:${size.h}mm;--m:${MARGIN_MM}mm">
${headHtml(model)}
<div class="wk-fit fitbox" data-fit="box">${html}</div>
${footHtml(model)}
</article>`;
}

/** The sheet(s) for a model in one theme. */
function sheets(model, theme) {
  const size = pageSize(model.paper, model.orientation, model.format);
  const L = labelsFor(model.lang, model.labels);
  const cls = `sheet theme-${theme.id}`;
  if (model.mode === 'week') return weekSheet(model, `${cls} wk`, size, L);
  if (model.format === 'pocket') return pocketSheets(model, `${cls} pocket`, size, L);
  return routeSheet(model, cls, size, L);
}

function page({ model, themes, body, webfonts, single }) {
  const size = pageSize(model.paper, model.orientation, model.format);
  const margin = model.format === 'pocket' ? 0 : MARGIN_MM;
  return `<!doctype html>
<html lang="${esc(model.lang)}" dir="${model.dir}" data-fit="pending"${single ? ` class="theme-${themes[0].id}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(model.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${size.w}mm ${size.h}mm;margin:${margin}mm}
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

/** Check a document and build its model, or throw with every problem listed. */
function build(doc, over = {}) {
  const merged = { ...doc };
  for (const k of ['theme', 'paper', 'orientation', 'format', 'clock']) if (over[k]) merged[k] = over[k];
  const { errors, model } = normalize(merged);
  if (errors.length) throw new Error(`the document has ${errors.length} problem${errors.length > 1 ? 's' : ''}:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  return model;
}

/** Render one print-ready timetable. Options override the document's theme, paper, orientation, format and clock. */
export function renderDoc(doc, opts = {}) {
  const model = build(doc, opts);
  const theme = pickTheme(model.theme);
  return page({ model, themes: [theme], body: sheets(model, theme), webfonts: opts.webfonts !== false, single: true });
}

/** Render the same timetable in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, webfonts = true, ...opts } = {}) {
  const model = build(doc, opts);
  const list = themes.map(pickTheme);
  const body = `<div class="previews">\n${list
    .map((t) => `<figure class="preview"><div class="pages">${sheets(model, t)}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}\n</div>`;
  return page({ model, themes: list, body, webfonts, single: false });
}

/** How many printed pages a model needs when it is a pocket fold-out; null for a flowing sheet. */
export function pocketPageCount(doc, opts = {}) {
  const model = build(doc, { ...opts, format: 'pocket' });
  return pocketPanels(model).length / POCKET_PANELS;
}
