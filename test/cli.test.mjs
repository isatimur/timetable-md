// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/timetable-md/scripts/timetable-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'timetable-md.mjs');
const ENGINE = path.join(root, 'skills', 'timetable-md', 'scripts', 'timetable-md.mjs');
const example = path.join(root, 'examples', 'selkie-island-ferry.yaml');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'timetable-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const tiny = 'title: T\nstops: [A, B]\ntimetables:\n  - name: N\n    trips:\n      - [07:00, 07:10]\n';

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.yaml', 'title: T\nstops: [A, B]\ntimetables:\n  - name: N\n    trips:\n      - [07:20, 07:10]\n      - [07:00, soon]\ntheme: neon\n')]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(bad.stderr, /times must increase/);
  assert.match(bad.stderr, /is not a time/);
  const broken = run(['validate', write('broken.yaml', 'title: [')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid YAML: line 1/);
  const badJson = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(badJson.status, 1);
  assert.match(badJson.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.yaml']).stderr, /no such file/);
  assert.equal(run(['validate', write('ok.json', { title: 'T', stops: ['A', 'B'], timetables: [{ name: 'N', trips: [['07:00', '07:10']] }] })]).status, 0);
  const bom = run(['validate', write('bom.yaml', String.fromCharCode(0xfeff) + tiny)]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints warnings and still passes', () => {
  const r = run(['validate', write('warn.yaml', 'title: T\nstops: [A, B]\nnotes:\n  z: Unused.\ntimetables:\n  - name: N\n    trips:\n      - [07:00, 07:10]\n')]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: notes.z: this footnote is never used/);
});

test('render writes the HTML file; theme, paper, clock and pocket flags apply', () => {
  const out = path.join(tmp, 'out', 'ferry.html');
  const r = run(['render', example, '--theme', 'enamel', '--paper', 'letter', '--orientation', 'portrait', '--clock', '24h', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme enamel, sheet, letter portrait/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-enamel"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /<span class="v">07:10<\/span>/);
  const pocket = path.join(tmp, 'pocket.html');
  assert.equal(run(['render', example, '--pocket', '--out', pocket]).status, 0);
  assert.match(fs.readFileSync(pocket, 'utf8'), /class="sheet theme-harbour pocket"/);
});

test('render defaults the output next to the input file', () => {
  const input = write('line.yaml', tiny);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'line.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
  const json = write('plain.json', { title: 'T', stops: ['A', 'B'], timetables: [{ name: 'N', trips: [['07:00', '07:10']] }] });
  assert.equal(run(['render', json]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'plain.html')));
});

test('preview renders three themes by default, or the chosen ones', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  const two = path.join(tmp, 'prev2.html');
  assert.equal(run(['preview', example, '--themes', 'rail,class', '--out', two]).status, 0);
  assert.equal((fs.readFileSync(two, 'utf8').match(/<figure/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--clock', '36h']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'rail,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
