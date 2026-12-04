#!/usr/bin/env node
// timetable-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalize } from './lib/model.mjs';
import { readDocument } from './lib/load.mjs';
import { renderDoc, renderPreview } from './lib/render.mjs';
import { PAPER_IDS, DEFAULT_PAPER, ORIENTATIONS, FORMATS, CLOCKS } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `timetable-md ${VERSION}: a list of stops and times to a timetable people can read

Usage:
  timetable-md validate <timetable.yaml>
  timetable-md render   <timetable.yaml> [options] [--out timetable.html]
  timetable-md preview  <timetable.yaml> [--themes a,b,c] [options] [--out previews.html]
  timetable-md pdf      <timetable.html> [--out timetable.pdf]      (needs Playwright)
  timetable-md themes [--json]
  timetable-md help | --version

Options (they override the file):
  --theme <id>          ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
  --paper <id>          ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
  --orientation <side>  ${ORIENTATIONS.join(' or ')} (default landscape)
  --format <kind>       sheet, or pocket for a three-panel fold-out
  --pocket              Same as --format pocket
  --clock <kind>        ${CLOCKS.join(' or ')}: 12h sets PM times in bold
  --no-webfonts         Do not link Google Fonts; use local fonts only.

The file is YAML (.yaml, .yml) or JSON (.json). Times are 24-hour HH:MM.
Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'pocket']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Read, check and return the document; print warnings; throw with every error listed. */
function checked(file) {
  if (!file) throw new UsageError('Missing the timetable file (.yaml or .json).');
  const doc = readDocument(file);
  const { errors, warnings } = normalize(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: ferry.yaml -> ferry.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(ya?ml|json)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

/** The options that override the document. */
function overrides(args) {
  return {
    theme: option(args.theme, THEME_IDS, 'theme'),
    paper: option(args.paper, PAPER_IDS, 'paper'),
    orientation: option(args.orientation, ORIENTATIONS, 'orientation'),
    format: args.pocket ? 'pocket' : option(args.format, FORMATS, 'format'),
    clock: option(args.clock, CLOCKS, 'clock'),
    webfonts: !args['no-webfonts'],
  };
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const over = overrides(args);
      const doc = checked(file);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderDoc(doc, over));
      const shown = normalize({ ...doc, ...Object.fromEntries(Object.entries(over).filter(([k, v]) => v && k !== 'webfonts')) }).model;
      process.stdout.write(`wrote ${out}: theme ${shown.theme}, ${shown.format}, ${shown.paper} ${shown.orientation}\n`);
      return;
    }
    case 'preview': {
      const over = overrides(args);
      const doc = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS.slice(0, 3);
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { ...over, themes }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
