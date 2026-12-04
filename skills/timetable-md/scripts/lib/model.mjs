// Read a timetable document and build the model the renderer draws.
// normalize() checks everything and returns { errors, warnings, model }.
// validate.mjs wraps it; render.mjs calls it and refuses a document with errors.

import { THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { PAPER_IDS, DEFAULT_PAPER, ORIENTATIONS, FORMATS, CLOCKS, MODES } from './papers.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { charCount, langDir } from './text.mjs';
import { parseTime, parseSpan, formatTime } from './time.mjs';

export const LIMITS = {
  title: 120,
  kicker: 60,
  footer: 160,
  note: 200,
  name: 60,
  section: 80,
  label: 12,
  lesson: 40,
  detail: 40,
  stops: 40,
  timetables: 12,
  trips: 80,
  days: 14,
  periods: 24,
};
export const REQUIRED = ['title'];
export const ROUTE_FIELDS = ['stops', 'timetables', 'notes', 'loop', 'compress'];
export const WEEK_FIELDS = ['days', 'periods'];
const COMMON = ['$schema', 'title', 'kicker', 'footer', 'mode', 'theme', 'paper', 'orientation', 'format', 'clock', 'lang', 'labels'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const NO_CALL = new Set(['', '-', '–', '—', '·', '|']);
const SPAN_MAX = 6;
const EVERY_MIN_STEPS = 3;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string';
const plain = (v) => (v === null || v === undefined || (isText(v) && v.trim() === ''));

/** Check a document and build its model. */
export function normalize(doc) {
  const errors = [];
  const warnings = [];
  const E = (where, msg) => errors.push(where ? `${where}: ${msg}` : msg);
  const W = (where, msg) => warnings.push(where ? `${where}: ${msg}` : msg);
  if (!isObj(doc)) {
    E('', 'the file must hold one object (title, stops, timetables ...)');
    return { errors, warnings, model: null };
  }

  const mode = doc.mode === undefined ? 'route' : doc.mode;
  if (!MODES.includes(mode)) E('mode', `"${mode}" is not a mode; use one of: ${MODES.join(', ')}`);
  const allowed = [...COMMON, ...(mode === 'week' ? WEEK_FIELDS : ROUTE_FIELDS)];
  for (const key of Object.keys(doc)) {
    if (allowed.includes(key)) continue;
    const other = mode === 'week' ? ROUTE_FIELDS : WEEK_FIELDS;
    E('', `unknown field "${key}"${other.includes(key) ? ` (it belongs to ${mode === 'week' ? 'the route' : 'the week'} mode)` : ` (allowed: ${allowed.filter((k) => k !== '$schema').join(', ')})`}`);
  }

  const text = (where, value, max, { required = false } = {}) => {
    if (plain(value)) {
      if (required) E(where, 'is required and must be non-empty text');
      return undefined;
    }
    if (!isText(value)) {
      E(where, 'must be text');
      return undefined;
    }
    if (charCount(value) > max) E(where, `has ${charCount(value)} characters; the limit is ${max}`);
    return value.trim();
  };
  const oneOf = (where, value, list, fallback) => {
    if (value === undefined || value === null) return fallback;
    if (!list.includes(value)) {
      E(where, `"${value}" is not allowed; use one of: ${list.join(', ')}`);
      return fallback;
    }
    return value;
  };

  const title = text('title', doc.title, LIMITS.title, { required: true });
  const kicker = text('kicker', doc.kicker, LIMITS.kicker);
  const footer = text('footer', doc.footer, LIMITS.footer);
  if (doc.$schema !== undefined && !isText(doc.$schema)) E('$schema', 'must be text');
  const theme = oneOf('theme', doc.theme, THEME_IDS, DEFAULT_THEME);
  const paper = oneOf('paper', doc.paper, PAPER_IDS, DEFAULT_PAPER);
  const orientation = oneOf('orientation', doc.orientation, ORIENTATIONS, 'landscape');
  const format = oneOf('format', doc.format, FORMATS, 'sheet');
  const clock = oneOf('clock', doc.clock, CLOCKS, '24h');
  let lang = 'en';
  if (doc.lang !== undefined) {
    if (!isText(doc.lang) || !LANG.test(doc.lang)) E('lang', `"${doc.lang}" is not a language tag; use a tag such as "en", "pt-BR" or "ar"`);
    else lang = doc.lang;
  }
  const labels = {};
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) E('labels', 'must be a map such as { every: "then every {n} minutes until" }');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) E(`labels.${k}`, `unknown label; use one of: ${LABEL_KEYS.join(', ')}`);
        else labels[k] = text(`labels.${k}`, v, LIMITS.section) ?? '';
      }
    }
  }

  // Footnote letters.
  const notes = {};
  const used = new Map(); // letter -> first place it is used
  const letters = (where, value) => {
    if (plain(value)) return [];
    const list = isText(value) ? [...value.replace(/[\s,]+/g, '')] : Array.isArray(value) ? value : null;
    if (!list || !list.every((l) => isText(l) && /^[a-z]$/.test(l))) {
      E(where, `needs footnote letters such as "a" or "ab" (lowercase a to z), found ${JSON.stringify(value)}`);
      return [];
    }
    for (const l of list) if (!used.has(l)) used.set(l, where);
    return [...new Set(list)];
  };
  if (mode === 'route' && doc.notes !== undefined) {
    if (!isObj(doc.notes)) E('notes', 'must be a map from a letter to its text, such as { a: "Calls on request." }');
    else {
      for (const [k, v] of Object.entries(doc.notes)) {
        if (!/^[a-z]$/.test(k)) E(`notes.${k}`, 'a footnote key must be one lowercase letter, a to z');
        const t = text(`notes.${k}`, v, LIMITS.note, { required: true });
        if (t) notes[k] = t;
      }
    }
  }

  const model = { mode, title, kicker, footer, theme, paper, orientation, format, clock, lang, dir: langDir(lang), labels, notes };

  if (mode === 'week') normWeek(doc, model, { E, W, text, letters });
  else normRoute(doc, model, { E, W, text, letters });

  // Every footnote letter in use must be defined; every defined one should be in use.
  if (mode === 'route') {
    for (const [l, where] of used) if (!notes[l]) E(where, `footnote "${l}" is not defined; add it under notes: ${l}: "..."`);
    for (const l of Object.keys(notes)) if (!used.has(l)) W(`notes.${l}`, 'this footnote is never used');
  } else {
    for (const [l, where] of used) E(where, `footnote "${l}" is not defined; footnotes belong to the route mode`);
  }
  model.usedNotes = [...used.keys()].sort();
  return { errors, warnings, model };
}

// ---------------------------------------------------------------- route mode

function normStops(where, list, { E, text, letters }) {
  if (!Array.isArray(list)) {
    E(where, 'must be a list of stops, in order');
    return [];
  }
  if (list.length > LIMITS.stops) E(where, `has ${list.length} stops; the limit is ${LIMITS.stops}`);
  const out = [];
  list.forEach((item, i) => {
    const w = `${where}[${i}]`;
    if (isText(item) || typeof item === 'number') {
      const name = text(w, String(item), LIMITS.name, { required: true });
      out.push({ name: name ?? '', notes: [], connects: undefined });
    } else if (isObj(item)) {
      for (const k of Object.keys(item)) if (!['name', 'note', 'connects'].includes(k)) E(w, `unknown field "${k}" (allowed: name, note, connects)`);
      out.push({
        name: text(`${w}.name`, item.name, LIMITS.name, { required: true }) ?? '',
        notes: letters(`${w}.note`, item.note),
        connects: text(`${w}.connects`, item.connects, LIMITS.name),
      });
    } else E(w, 'must be a stop name or { name, note, connects }');
  });
  return out;
}

function cellOf(raw, where, ctx) {
  const { E, letters } = ctx;
  if (raw === null || raw === undefined) return null;
  if (!isText(raw)) {
    E(where, `a time must be text such as "07:35" (found ${JSON.stringify(raw)}); use "-" where the vehicle does not call`);
    return undefined;
  }
  const t = raw.trim();
  if (NO_CALL.has(t)) return null;
  const m = /^(\S+?)\s*\^\s*([a-z]+)$/.exec(t);
  const timeText = m ? m[1] : t;
  const min = parseTime(timeText);
  if (min === null) {
    E(where, `"${raw}" is not a time; write HH:MM in 24-hour time, such as "07:35" or "14:05"`);
    return undefined;
  }
  return { min, notes: m ? letters(where, m[2]) : [] };
}

function normRoute(doc, model, ctx) {
  const { E, W, text, letters } = ctx;
  model.loop = doc.loop === true;
  if (doc.loop !== undefined && typeof doc.loop !== 'boolean') E('loop', 'must be true or false');
  if (doc.compress !== undefined && typeof doc.compress !== 'boolean') E('compress', 'must be true or false');
  const compress = doc.compress !== false;

  const base = doc.stops === undefined ? null : normStops('stops', doc.stops, ctx);
  if (base && base.length < 2) E('stops', 'needs at least two stops');
  model.stops = base || [];

  const tts = doc.timetables;
  model.tables = [];
  if (!Array.isArray(tts) || tts.length === 0) {
    E('timetables', 'must be a list with at least one timetable (name, days, trips)');
    return;
  }
  if (tts.length > LIMITS.timetables) E('timetables', `has ${tts.length} timetables; the limit is ${LIMITS.timetables}`);

  tts.forEach((tt, ti) => {
    const w = `timetables[${ti}]`;
    if (!isObj(tt)) return E(w, 'must be a map with a name and trips');
    for (const k of Object.keys(tt)) if (!['name', 'days', 'direction', 'reverse', 'stops', 'note', 'trips'].includes(k)) E(w, `unknown field "${k}" (allowed: name, days, direction, reverse, stops, note, trips)`);
    const name = text(`${w}.name`, tt.name, LIMITS.section, { required: true });
    const days = text(`${w}.days`, tt.days, LIMITS.section);
    const direction = text(`${w}.direction`, tt.direction, LIMITS.section);
    const noteLetters = letters(`${w}.note`, tt.note);
    let stops;
    if (tt.stops !== undefined) {
      stops = normStops(`${w}.stops`, tt.stops, ctx);
      if (tt.reverse) E(w, 'use either "stops" or "reverse", not both');
    } else if (!base) {
      E(w, 'has no stops, and the document has no top-level "stops" to share');
      stops = [];
    } else stops = tt.reverse === true ? [...base].reverse() : base;
    if (tt.reverse !== undefined && typeof tt.reverse !== 'boolean') E(`${w}.reverse`, 'must be true or false');
    if (stops.length < 2) {
      if (tt.stops !== undefined) E(`${w}.stops`, 'needs at least two stops');
      stops = stops.length ? stops : [];
    }
    const table = { name: name ?? '', days, direction, notes: noteLetters, stops, cols: [] };
    model.tables.push(table);

    if (!Array.isArray(tt.trips) || tt.trips.length === 0) return E(`${w}.trips`, 'must be a list with at least one trip');
    if (tt.trips.length > LIMITS.trips) E(`${w}.trips`, `has ${tt.trips.length} trips; the limit is ${LIMITS.trips}`);

    let prevFirst = -1;
    tt.trips.forEach((trip, ki) => {
      const tw = `${w}.trips[${ki}]`;
      let times;
      let label;
      let tripNotes = [];
      let every;
      let until;
      if (Array.isArray(trip)) times = trip;
      else if (isObj(trip)) {
        for (const k of Object.keys(trip)) if (!['times', 'label', 'note', 'every', 'until'].includes(k)) E(tw, `unknown field "${k}" (allowed: times, label, note, every, until)`);
        times = trip.times;
        label = text(`${tw}.label`, trip.label, LIMITS.label);
        tripNotes = letters(`${tw}.note`, trip.note);
        every = trip.every;
        until = trip.until;
      } else return E(tw, 'must be a list of times, or { times, label, note, every, until }');
      if (!Array.isArray(times)) return E(tw, 'needs a "times" list with one time for each stop');
      if (stops.length && times.length !== stops.length) {
        return E(tw, `has ${times.length} time${times.length === 1 ? '' : 's'} for ${stops.length} stops; write "-" where the vehicle does not call`);
      }
      const cells = times.map((raw, si) => cellOf(raw, `${tw} (${stops[si]?.name ?? `stop ${si + 1}`})`, ctx));
      if (cells.includes(undefined)) return;
      const calls = cells.map((c, si) => (c ? { ...c, si } : null)).filter(Boolean);
      if (calls.length < 2) W(tw, 'calls at fewer than two stops');
      for (let i = 1; i < calls.length; i++) {
        const a = calls[i - 1];
        const b = calls[i];
        const at = (c) => `${formatTime(c.min).text} at "${stops[c.si].name}"`;
        if (b.min < a.min) E(tw, `times must increase along a trip: ${at(b)} is earlier than ${at(a)}`);
        else if (b.min === a.min) W(tw, `${at(b)} and ${at(a)} are the same minute`);
      }
      if (calls.length && calls[0].min < prevFirst) W(tw, `leaves before the trip before it (${formatTime(calls[0].min).text}); check the order of the trips`);
      if (calls.length) prevFirst = calls[0].min;

      const trips = { label, notes: tripNotes, cells };
      if (every === undefined && until === undefined) {
        table.cols.push({ kind: 'trip', ...trips });
        return;
      }
      // A regular run: this trip repeats every N minutes until a last departure time.
      if (!Number.isInteger(every) || every < 1 || every > 720) return E(`${tw}.every`, 'must be a whole number of minutes, from 1 to 720');
      const last = parseTime(until);
      if (last === null) return E(`${tw}.until`, `"${until}" is not a time; write HH:MM in 24-hour time`);
      if (!calls.length) return E(tw, 'a regular run needs at least one time');
      const span = last - calls[0].min;
      if (span < every) return E(`${tw}.until`, `must be at least ${every} minutes after the first time (${formatTime(calls[0].min).text})`);
      if (span % every !== 0) return E(`${tw}.until`, `${until} is ${span} minutes after ${formatTime(calls[0].min).text}; that is not a whole number of ${every}-minute steps`);
      const steps = span / every;
      const shifted = (k) => ({ ...trips, cells: cells.map((c) => (c ? { ...c, min: c.min + k * every } : null)) });
      if (compress && steps >= EVERY_MIN_STEPS) {
        table.cols.push({ kind: 'trip', ...trips });
        table.cols.push({ kind: 'every', every, until: last });
        table.cols.push({ kind: 'trip', ...shifted(steps), repeat: true });
      } else {
        for (let k = 0; k <= steps; k++) table.cols.push({ kind: 'trip', ...shifted(k), repeat: k > 0 });
      }
    });
  });
}

// ----------------------------------------------------------------- week mode

function normWeek(doc, model, ctx) {
  const { E, W, text } = ctx;
  if (!Array.isArray(doc.days) || doc.days.length === 0) E('days', 'must be a list of day names, such as [Mon, Tue, Wed, Thu, Fri]');
  const days = [];
  for (const [i, d] of (Array.isArray(doc.days) ? doc.days : []).entries()) {
    if (isText(d)) days.push({ name: text(`days[${i}]`, d, LIMITS.name, { required: true }) ?? '' });
    else if (isObj(d)) {
      for (const k of Object.keys(d)) if (!['name', 'short'].includes(k)) E(`days[${i}]`, `unknown field "${k}" (allowed: name, short)`);
      days.push({ name: text(`days[${i}].name`, d.name, LIMITS.name, { required: true }) ?? '', short: text(`days[${i}].short`, d.short, LIMITS.label) });
    } else E(`days[${i}]`, 'must be a day name or { name, short }');
  }
  if (days.length > LIMITS.days) E('days', `has ${days.length} days; the limit is ${LIMITS.days}`);
  model.days = days;

  const periods = doc.periods;
  model.rows = [];
  if (!Array.isArray(periods) || periods.length === 0) return E('periods', 'must be a list of periods (label, time, lessons)');
  if (periods.length > LIMITS.periods) E('periods', `has ${periods.length} periods; the limit is ${LIMITS.periods}`);

  const tones = new Map();
  const toneOf = (subject) => {
    const key = subject.toLocaleLowerCase();
    if (!tones.has(key)) tones.set(key, tones.size % 8);
    return tones.get(key);
  };
  const covered = days.map(() => 0); // rows still covered by a long lesson, per day
  let prevEnd = -1;
  periods.forEach((p, ri) => {
    const w = `periods[${ri}]`;
    if (!isObj(p)) return E(w, 'must be a map with label, time and lessons');
    for (const k of Object.keys(p)) if (!['label', 'time', 'break', 'lessons'].includes(k)) E(w, `unknown field "${k}" (allowed: label, time, break, lessons)`);
    const label = text(`${w}.label`, p.label === undefined || p.label === null ? p.label : String(p.label), LIMITS.name);
    let span = null;
    if (!plain(p.time)) {
      span = parseSpan(isText(p.time) ? p.time : '');
      if (!span) E(`${w}.time`, `"${p.time}" is not a time; write HH:MM-HH:MM in 24-hour time, such as "08:30-09:15"`);
      else {
        if (span.end !== null && span.end <= span.start) E(`${w}.time`, `${p.time} ends before it starts`);
        if (span.start < prevEnd) E(`${w}.time`, `${p.time} starts before the period above it ends; periods must run in order`);
        prevEnd = span.end ?? span.start;
      }
    }
    if (p.break !== undefined && typeof p.break !== 'boolean') E(`${w}.break`, 'must be true or false');
    if (!label && !span) E(w, 'needs a label or a time');
    if (p.break === true) {
      if (p.lessons !== undefined) W(w, 'a break has no lessons; they are ignored');
      covered.forEach((c, d) => {
        if (c > 0) E(w, `a break cannot fall inside a double lesson on ${days[d].name}`);
      });
      model.rows.push({ kind: 'break', label: label ?? '', span });
      return;
    }
    const lessons = p.lessons === undefined ? [] : p.lessons;
    if (!Array.isArray(lessons)) return E(`${w}.lessons`, 'must be a list with one entry for each day');
    if (lessons.length > days.length) E(`${w}.lessons`, `has ${lessons.length} entries for ${days.length} days`);
    const cells = days.map((day, d) => {
      const raw = lessons[d];
      const cw = `${w}.lessons[${d}] (${day.name})`;
      if (covered[d] > 0) {
        covered[d]--;
        if (!plain(raw) && !(isText(raw) && NO_CALL.has(raw.trim()))) E(cw, 'overlaps a double lesson above it; leave this entry empty ("-")');
        return { kind: 'covered' };
      }
      if (plain(raw) || (isText(raw) && NO_CALL.has(raw.trim()))) return { kind: 'free' };
      let lesson;
      if (isText(raw)) lesson = { subject: text(cw, raw, LIMITS.lesson, { required: true }) ?? '' };
      else if (isObj(raw)) {
        for (const k of Object.keys(raw)) if (!['subject', 'room', 'teacher', 'span'].includes(k)) E(cw, `unknown field "${k}" (allowed: subject, room, teacher, span)`);
        lesson = {
          subject: text(`${cw}.subject`, raw.subject, LIMITS.lesson, { required: true }) ?? '',
          room: text(`${cw}.room`, raw.room, LIMITS.detail),
          teacher: text(`${cw}.teacher`, raw.teacher, LIMITS.detail),
        };
        if (raw.span !== undefined) {
          if (!Number.isInteger(raw.span) || raw.span < 1 || raw.span > SPAN_MAX) E(`${cw}.span`, `must be a whole number from 1 to ${SPAN_MAX}`);
          else lesson.span = raw.span;
        }
      } else {
        E(cw, 'must be a subject name, "-" for a free period, or { subject, room, teacher, span }');
        return { kind: 'free' };
      }
      lesson.tone = toneOf(lesson.subject);
      lesson.span ??= 1;
      covered[d] = lesson.span - 1;
      return { kind: 'lesson', ...lesson };
    });
    model.rows.push({ kind: 'period', label: label ?? '', span, cells });
  });
  covered.forEach((c, d) => {
    if (c > 0) E('periods', `a double lesson on ${days[d]?.name ?? 'a day'} runs past the last period`);
  });
  if (model.rows.every((r) => r.kind === 'break')) W('periods', 'every period is a break');
}
