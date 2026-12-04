// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme, mode and format;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDoc, renderPreview } from '../skills/timetable-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/timetable-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A route document where every text field holds the string t. */
const route = (t) => ({
  title: t,
  kicker: t,
  footer: t,
  labels: { every: `${t} {n}`, notes: t, contents: t, part: t },
  stops: [{ name: t, note: 'a', connects: t }, t, { name: t }],
  notes: { a: t },
  timetables: [
    {
      name: t,
      days: t,
      direction: t,
      note: 'a',
      trips: [
        { times: ['07:10', '07:20', '07:30'], label: t.slice(0, 12), note: 'a' },
        { times: ['08:10', '08:20^a', '08:30'], every: 30, until: '10:10' },
      ],
    },
  ],
});

const week = (full) => {
  const t = full.slice(0, 38);
  return weekOf(t);
};
const weekOf = (t) => ({
  title: t,
  kicker: t,
  footer: t,
  mode: 'week',
  days: [t, { name: t, short: t.slice(0, 12) }],
  periods: [
    { label: t, time: '09:00-10:00', lessons: [{ subject: t, room: t, teacher: t, span: 2 }, t] },
    { label: t, time: '10:00-11:00', lessons: ['-', { subject: t }] },
    { label: t, time: '11:00-11:15', break: true },
  ],
});

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe|b)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every text field, theme and format are escaped', () => {
  for (const attack of ATTACKS) {
    for (const theme of THEME_IDS) {
      for (const format of ['sheet', 'pocket']) assertSafe(renderDoc(route(attack), { theme, format }), `route/${theme}/${format}: ${attack}`);
      assertSafe(renderDoc(week(attack), { theme }), `week/${theme}: ${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  assert.throws(() => renderDoc({ ...route('x'), lang: 'en" onload="alert(1)' }), /lang/);
  const html = renderDoc({ ...route('x'), lang: 'en-GB' });
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(route(ATTACKS[0])), 'preview');
  assertSafe(renderPreview(week(ATTACKS[1])), 'preview week');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261204;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const t = text(10);
    const doc = i % 2 ? route(t) : week(t);
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      const html = renderDoc(doc, { theme, format: i % 4 === 1 ? 'pocket' : 'sheet' });
      assertSafe(html, `case ${i}`);
    } catch (e) {
      // Over-long random text is a valid reason to refuse; anything else is a failure.
      if (/the document has \d+ problem/.test(e.message) && /characters; the limit is/.test(e.message)) continue;
      e.message += `\n(seed ${SEED}, case ${i}, text ${JSON.stringify(t)})`;
      throw e;
    }
  }
});
