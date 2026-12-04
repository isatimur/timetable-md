// Engine tests: YAML reader, validation, model, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml, YamlError } from '../skills/timetable-md/scripts/lib/yaml.mjs';
import { parseDocument, readDocument } from '../skills/timetable-md/scripts/lib/load.mjs';
import { validate, LIMITS, REQUIRED } from '../skills/timetable-md/scripts/lib/validate.mjs';
import { normalize } from '../skills/timetable-md/scripts/lib/model.mjs';
import { renderDoc, renderPreview, pocketPanels } from '../skills/timetable-md/scripts/lib/render.mjs';
import { textDir, langDir, esc } from '../skills/timetable-md/scripts/lib/text.mjs';
import { parseTime, formatTime } from '../skills/timetable-md/scripts/lib/time.mjs';
import { PAPERS, PAPER_IDS, pageSize } from '../skills/timetable-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/timetable-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => /\.(ya?ml|json)$/.test(f));
const load = (f) => readDocument(path.join(root, 'examples', f));

const base = () => ({
  title: 'Ferry',
  stops: ['A', 'B', 'C'],
  notes: { a: 'On request.' },
  timetables: [{ name: 'Daily', trips: [['07:10', '07:20', '07:40'], ['08:10', '08:20^a', '08:40']] }],
});
const errorsOf = (doc) => validate(doc).errors.join('\n');

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('yaml: maps, lists, flow collections, quotes, comments, block text', () => {
  const doc = parseYaml(`
# comment
title: "Hello # not a comment"   # a comment
n: 42
flag: true
nothing: ~
list:
  - one
  - two: 2
    three: 3
  - [07:10, "-", 'it''s']
  - { a: 1, b: [x, y] }
same:
- p
- q
note: |
  line one
  line two
`);
  assert.deepEqual(doc, {
    title: 'Hello # not a comment',
    n: 42,
    flag: true,
    nothing: null,
    list: ['one', { two: 2, three: 3 }, ['07:10', '-', "it's"], { a: 1, b: ['x', 'y'] }],
    same: ['p', 'q'],
    note: 'line one\nline two',
  });
  assert.deepEqual(parseYaml('a: [1,\n  2]'), { a: [1, 2] });
});

test('yaml: clear errors with line numbers', () => {
  assert.throws(() => parseYaml('a: 1\na: 2'), /line 2: the key "a" appears twice/);
  assert.throws(() => parseYaml('a:\n\tb: 1'), /line 2: use spaces/);
  assert.throws(() => parseYaml('a: &x 1'), /anchors/);
  assert.throws(() => parseYaml('a: [1, 2'), YamlError);
  assert.throws(() => parseYaml('a: "open'), /not closed/);
  assert.throws(() => parseYaml('just text'), /expected "key: value"/);
  assert.throws(() => parseDocument('a: [', 'x.yaml'), /x.yaml is not valid YAML: line 1/);
  assert.throws(() => parseDocument('{', 'x.json'), /not valid JSON/);
  assert.deepEqual(parseDocument('{"title":"T"}', 'x.json'), { title: 'T' });
});

test('time helpers', () => {
  assert.equal(parseTime('07:35'), 455);
  assert.equal(parseTime('25:30'), 1530);
  assert.equal(parseTime('7:05'), 425);
  assert.equal(parseTime('30:00'), null);
  assert.equal(parseTime('07:60'), null);
  assert.equal(parseTime('noon'), null);
  assert.deepEqual(formatTime(455, '24h'), { text: '07:35', pm: false });
  assert.deepEqual(formatTime(14 * 60 + 5, '12h'), { text: '2:05', pm: true });
  assert.deepEqual(formatTime(0, '12h'), { text: '12:00', pm: false });
  assert.deepEqual(formatTime(12 * 60, '12h'), { text: '12:00', pm: true });
  assert.deepEqual(formatTime(25 * 60 + 15, '24h'), { text: '01:15', pm: false });
});

test('validate: a good document, required fields, unknown fields, enums, limits', () => {
  assert.deepEqual(validate(base()), { errors: [], warnings: [] });
  assert.match(errorsOf({ stops: ['A', 'B'] }), /title: is required/);
  assert.match(errorsOf({ ...base(), colour: 'red' }), /unknown field "colour"/);
  assert.match(errorsOf({ ...base(), days: ['Mon'] }), /"days" \(it belongs to the week mode\)/);
  assert.match(errorsOf({ ...base(), theme: 'neon' }), /theme: "neon" is not allowed/);
  assert.match(errorsOf({ ...base(), paper: 'a3' }), /paper: "a3"/);
  assert.match(errorsOf({ ...base(), clock: '36h' }), /clock/);
  assert.match(errorsOf({ ...base(), lang: 'english!' }), /lang/);
  assert.match(errorsOf({ ...base(), title: 'x'.repeat(121) }), /121 characters; the limit is 120/);
  assert.match(errorsOf({ ...base(), footer: 5 }), /footer: must be text/);
  assert.match(errorsOf([]), /one object/);
  assert.match(errorsOf(null), /one object/);
  assert.match(errorsOf({ ...base(), labels: { every: 'x', bogus: 'y' } }), /labels.bogus/);
});

test('validate: times increase along a trip', () => {
  const doc = base();
  doc.timetables[0].trips.push(['09:10', '09:00', '09:40']);
  assert.match(errorsOf(doc), /times must increase along a trip: 09:00 at "B" is earlier than 09:10 at "A"/);
  const same = base();
  same.timetables[0].trips[0] = ['07:10', '07:10', '07:40'];
  assert.deepEqual(validate(same).errors, []);
  assert.match(validate(same).warnings.join(), /same minute/);
  const skip = base();
  skip.timetables[0].trips[0] = ['07:10', '-', '07:40'];
  assert.deepEqual(validate(skip).errors, [], 'a skipped stop is fine');
  const midnight = base();
  midnight.timetables[0].trips[0] = ['23:50', '24:10', '24:30'];
  assert.deepEqual(validate(midnight).errors, [], 'after midnight: 24:10');
  const wrap = base();
  wrap.timetables[0].trips[0] = ['23:50', '00:10', '00:30'];
  assert.match(errorsOf(wrap), /earlier than/);
});

test('validate: wrong counts, bad times, order of trips', () => {
  const short = base();
  short.timetables[0].trips[0] = ['07:10', '07:20'];
  assert.match(errorsOf(short), /has 2 times for 3 stops; write "-"/);
  const bad = base();
  bad.timetables[0].trips[0] = ['07:10', 'soon', '07:40'];
  assert.match(errorsOf(bad), /"soon" is not a time/);
  const num = base();
  num.timetables[0].trips[0] = ['07:10', 730, '07:40'];
  assert.match(errorsOf(num), /a time must be text/);
  const order = base();
  order.timetables[0].trips.reverse();
  assert.match(validate(order).warnings.join(), /leaves before the trip before it/);
  assert.match(errorsOf({ ...base(), stops: ['A'] }), /needs at least two stops/);
  assert.match(errorsOf({ ...base(), timetables: [] }), /at least one timetable/);
});

test('validate: every footnote letter is defined; unused ones warn', () => {
  const doc = base();
  doc.timetables[0].trips[1] = ['08:10', '08:20^z', '08:40'];
  assert.match(errorsOf(doc), /footnote "z" is not defined/);
  const stop = base();
  stop.stops[0] = { name: 'A', note: 'q' };
  assert.match(errorsOf(stop), /footnote "q" is not defined/);
  const trip = base();
  trip.timetables[0].trips[0] = { times: ['07:10', '07:20', '07:40'], note: 'k' };
  assert.match(errorsOf(trip), /footnote "k" is not defined/);
  const unused = base();
  unused.notes.b = 'Never used.';
  assert.deepEqual(validate(unused).errors, []);
  assert.match(validate(unused).warnings.join(), /notes.b: this footnote is never used/);
  const key = base();
  key.notes.AB = 'bad key';
  assert.match(errorsOf(key), /one lowercase letter/);
  const letters = base();
  letters.timetables[0].trips[0] = ['07:10', '07:20^B', '07:40'];
  assert.match(errorsOf(letters), /is not a time/);
});

test('regular runs: every N minutes until a time', () => {
  const doc = base();
  doc.timetables[0].trips = [{ times: ['10:00', '10:10', '10:30'], every: 30, until: '12:00' }];
  const m = normalize(doc).model;
  assert.deepEqual(m.tables[0].cols.map((c) => c.kind), ['trip', 'every', 'trip']);
  assert.equal(m.tables[0].cols[1].every, 30);
  assert.equal(m.tables[0].cols[2].cells[0].min, 12 * 60);
  assert.equal(m.tables[0].cols[2].cells[2].min, 12 * 60 + 30);
  const full = normalize({ ...doc, compress: false }).model;
  assert.equal(full.tables[0].cols.length, 5);
  doc.timetables[0].trips[0].until = '10:50';
  assert.match(errorsOf(doc), /not a whole number of 30-minute steps/);
  doc.timetables[0].trips[0].until = '10:20';
  assert.match(errorsOf(doc), /at least 30 minutes after/);
  doc.timetables[0].trips[0] = { times: ['10:00', '10:10', '10:30'], every: 0, until: '12:00' };
  assert.match(errorsOf(doc), /whole number of minutes/);
  doc.timetables[0].trips[0] = { times: ['10:00', '10:10', '10:30'], every: 30, until: 'late' };
  assert.match(errorsOf(doc), /"late" is not a time/);
  doc.timetables[0].trips[0] = { times: ['10:00', '10:10', '10:30'], every: 30, until: '10:00' };
  assert.match(errorsOf(doc), /at least 30 minutes after/);
  // Two steps are not worth a column: the trips are written out.
  doc.timetables[0].trips[0] = { times: ['10:00', '10:10', '10:30'], every: 30, until: '11:00' };
  assert.deepEqual(normalize(doc).model.tables[0].cols.map((c) => c.kind), ['trip', 'trip', 'trip']);
});

test('reverse and own stops', () => {
  const doc = base();
  doc.timetables.push({ name: 'Back', reverse: true, trips: [['09:00', '09:20', '09:40']] });
  const m = normalize(doc).model;
  assert.deepEqual(m.tables[1].stops.map((s) => s.name), ['C', 'B', 'A']);
  doc.timetables[1].stops = ['X', 'Y'];
  assert.match(errorsOf(doc), /either "stops" or "reverse"/);
  delete doc.timetables[1].reverse;
  doc.timetables[1].trips = [['09:00', '09:20']];
  assert.deepEqual(validate(doc).errors, []);
});

test('week mode: grid, double lessons, breaks, overlaps', () => {
  const week = {
    title: 'Class',
    mode: 'week',
    days: ['Mon', 'Tue'],
    periods: [
      { label: '1', time: '09:00-09:45', lessons: [{ subject: 'Maths', span: 2 }, 'Art'] },
      { label: '2', time: '09:45-10:30', lessons: ['-', 'Art'] },
      { label: 'Break', time: '10:30-10:45', break: true },
      { label: '3', time: '10:45-11:30', lessons: ['Music'] },
    ],
  };
  assert.deepEqual(validate(week), { errors: [], warnings: [] });
  const m = normalize(week).model;
  assert.equal(m.rows[0].cells[0].span, 2);
  assert.equal(m.rows[1].cells[0].kind, 'covered');
  assert.equal(m.rows[0].cells[0].tone, 0);
  assert.equal(m.rows[1].cells[1].tone, m.rows[0].cells[1].tone, 'the same subject keeps its tone');
  assert.equal(m.rows[3].cells[1].kind, 'free');
  const html = renderDoc(week, { theme: 'class' });
  assert.match(html, /rowspan="2"/);
  assert.match(html, /class="brk"/);
  const clash = structuredClone(week);
  clash.periods[1].lessons[0] = 'Art';
  assert.match(errorsOf(clash), /overlaps a double lesson/);
  const brk = structuredClone(week);
  brk.periods[0].lessons[0].span = 3;
  assert.match(errorsOf(brk), /break cannot fall inside a double lesson/);
  const back = structuredClone(week);
  back.periods[1].time = '09:30-10:30';
  assert.match(errorsOf(back), /starts before the period above it ends/);
  const long = structuredClone(week);
  long.periods[3].lessons = ['a', 'b', 'c'];
  assert.match(errorsOf(long), /3 entries for 2 days/);
  assert.match(errorsOf({ ...week, stops: ['A', 'B'] }), /"stops" \(it belongs to the route mode\)/);
  assert.match(errorsOf({ title: 'x', mode: 'week' }), /days: must be a list/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/timetable-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/timetable-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/timetable-md.schema.json to skills/timetable-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.equal(schema.properties.title.maxLength, LIMITS.title);
  assert.equal(schema.properties.kicker.maxLength, LIMITS.kicker);
  assert.equal(schema.properties.footer.maxLength, LIMITS.footer);
  assert.equal(schema.properties.notes.additionalProperties.maxLength, LIMITS.note);
  assert.equal(schema.properties.stops.maxItems, LIMITS.stops);
  assert.equal(schema.properties.timetables.maxItems, LIMITS.timetables);
  assert.equal(schema.properties.timetables.items.properties.trips.maxItems, LIMITS.trips);
  assert.equal(schema.properties.days.maxItems, LIMITS.days);
  assert.equal(schema.properties.periods.maxItems, LIMITS.periods);
});

test('render: the right page size, theme CSS, fit script, 12h bold PM', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      for (const orientation of ['landscape', 'portrait']) {
        const html = renderDoc(base(), { theme, paper, orientation });
        const s = pageSize(paper, orientation, 'sheet');
        assert.match(html, new RegExp(`@page\\{size:${s.w}mm ${s.h}mm;margin:10mm\\}`));
        assert.match(html, new RegExp(`<html lang="en" dir="ltr" data-fit="pending" class="theme-${theme}"`));
        assert.match(html, /<title>Ferry<\/title>/);
      }
    }
  }
  assert.equal(pageSize('a4', 'landscape', 'sheet').w, PAPERS.a4.h);
  const pm = renderDoc({ ...base(), clock: '12h', timetables: [{ name: 'D', trips: [['07:10', '07:20', '19:40']] }] });
  assert.match(pm, /<td class="t"><span class="v">7:10<\/span>/);
  assert.match(pm, /<td class="t pm"><span class="v">7:40<\/span>/);
  assert.match(renderDoc(base(), { clock: '24h' }), /<span class="v">07:10<\/span>/);
});

test('render: options override the document; a bad document throws with every problem', () => {
  assert.match(renderDoc({ ...base(), theme: 'harbour' }), /class="sheet theme-harbour"/);
  assert.match(renderDoc({ ...base(), theme: 'harbour' }, { theme: 'rail' }), /class="sheet theme-rail"/);
  assert.throws(() => renderDoc(base(), { theme: 'neon' }), /theme: "neon"/);
  assert.throws(() => renderDoc({ title: '' }), /2 problems|1 problem/);
  assert.doesNotMatch(renderDoc(base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderDoc(base()), /fonts\.googleapis/);
});

test('render: footnote letters, the every cell, the line diagram, the loop', () => {
  const doc = base();
  doc.stops[1] = { name: 'B', note: 'a', connects: 'Bus 4' };
  doc.timetables[0].trips = [{ times: ['10:00', '10:10', '10:30'], every: 30, until: '12:00', label: 'X' }];
  doc.loop = true;
  doc.stops.push('A');
  doc.timetables[0].trips[0].times.push('10:50');
  const html = renderDoc(doc);
  assert.match(html, /<td class="every" rowspan="4"><span dir="auto">then every 30 minutes until 12:00<\/span><\/td>/);
  assert.match(html, /<sup class="fn">a<\/sup>/);
  assert.match(html, /<li class="st ic">/);
  assert.match(html, /class="strip loop"/);
  assert.equal((html.match(/<li class="st/g) || []).length, 3, 'a loop does not draw the first stop twice');
  assert.match(html, /<aside class="notes">/);
});

test('pocket fold-out: a cover, then panels of at most five columns, padded to three per sheet', () => {
  const m = normalize(load('kestrel-peak-rack-railway.yaml')).model;
  const panels = pocketPanels(m);
  assert.equal(panels.length % 3, 0);
  assert.equal(panels[0].type, 'cover');
  const html = renderDoc(load('kestrel-peak-rack-railway.yaml'));
  assert.equal((html.match(/<article class="sheet theme-rail pocket/g) || []).length, panels.length / 3);
  assert.match(html, /@page\{size:297mm 210mm;margin:0mm\}/);
  const ferry = normalize({ ...load('selkie-island-ferry.yaml'), format: 'pocket' }).model;
  const ferryPanels = pocketPanels(ferry);
  for (const p of ferryPanels.filter((x) => x.type === 'table')) assert.ok(p.cols.length <= 5);
  assert.ok(ferryPanels.some((p) => p.part), 'a long table continues on a second panel');
  // The last panel of a table is not left with a lone column, and a spare slot is not blank.
  const tram = normalize(load('flower-valley-tram.yaml')).model;
  const tramPanels = pocketPanels(tram);
  const first = tramPanels.filter((p) => p.type === 'table' && p.table === tram.tables[0]);
  assert.deepEqual(first.map((p) => p.cols.length), [2, 4]);
  assert.equal(tramPanels.at(-1).type, 'route');
  assert.equal(tramPanels.filter((p) => p.type === 'blank').length, 0);
});

test('preview: one sheet per theme, with labels', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['harbour'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('he-IL'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    title: 'خط الترام',
    lang: 'ar',
    stops: ['المحطة المركزية', 'سوق الزهور'],
    timetables: [{ name: 'كل يوم', trips: [['07:10', '07:20']] }],
  };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderDoc(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="title" dir="auto">خط الترام<\/h1>/);
  assert.match(html, /المحطة المركزية/);
  const labels = renderDoc({ ...doc, timetables: [{ name: 'x', trips: [{ times: ['10:00', '10:10'], every: 30, until: '12:00' }] }] });
  assert.match(labels, /ثم كل 30 دقيقة حتى/);
  const he = renderDoc(load('flower-valley-tram.yaml'));
  assert.match(he, /<html lang="he" dir="rtl"/);
  assert.match(he, /ובהמשך כל 15 דקות עד/);
  const cjk = renderDoc({ title: '路線バス', kicker: 'Расписание', stops: ['駅前', 'São João'], timetables: [{ name: '平日', trips: [['07:10', '07:20']] }] });
  assert.match(cjk, /路線バス/);
  assert.match(cjk, /São João/);
  assert.match(cjk, /Расписание/);
  assert.match(cjk, /<html lang="en" dir="ltr"/);
  const own = renderDoc({ ...base(), timetables: [{ name: 'x', trips: [{ times: ['10:00', '10:10', '10:30'], every: 30, until: '12:00' }] }], labels: { every: 'puis {n} min jusqu’à' } });
  assert.match(own, /puis 30 min jusqu’à/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(THEME_IDS.length, 5);
});

test('every example renders in every theme and format', () => {
  for (const f of examples) {
    for (const theme of THEME_IDS) {
      for (const format of ['sheet', 'pocket']) {
        const doc = load(f);
        if (doc.mode === 'week' && format === 'pocket') continue;
        assert.match(renderDoc(doc, { theme, format }), /<article class="sheet/, `${f} ${theme} ${format}`);
      }
    }
  }
});
