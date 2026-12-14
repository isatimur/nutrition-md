// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/nutrition-md/scripts/nutrition-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'nutrition-md.mjs');
const ENGINE = path.join(root, 'skills', 'nutrition-md', 'scripts', 'nutrition-md.mjs');
const example = path.join(root, 'examples', fs.readdirSync(path.join(root, 'examples')).find((f) => f.endsWith('.json')));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nutrition-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

const recipe = (extra = {}) => ({ name: 'T', servings: 2, ingredients: [{ name: 'Oats', grams: 100, per100g: { kcal: 380, fat: 7, carbs: 68, protein: 13 } }], ...extra });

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
  assert.ok(list.length >= 5 && list.every((t) => t.id && t.label));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { name: '', servings: 2, ingredients: [{ name: 'x', grams: 5, per100g: { kcal: 1 } }], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /6 problems/);
  assert.match(bad.stderr, /ask the user for it, never guess/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(recipe()))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints warnings to stderr and still exits 0', () => {
  const r = run(['validate', write('warn.json', recipe({ ingredients: [{ name: 'x', grams: 5, per100g: { kcal: 1, fat: 5, saturates: 9, carbs: 1, protein: 1 } }] }))]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: "x": saturates \(9\) is above fat/);
});

test('render writes the HTML file; theme, paper, US style and label flags apply', () => {
  const out = path.join(tmp, 'out', 'label.html');
  const r = run(['render', example, '--theme', 'lab', '--paper', 'letter', '--us', 'linear', '--labels', 'us', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme lab, paper US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="card theme-lab"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /nf-linear/);
  assert.doesNotMatch(html, /Nutrition information/);
});

test('render defaults the output next to the input file', () => {
  const input = write('soup.json', recipe());
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'soup.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('compute prints the totals as JSON', () => {
  const r = run(['compute', write('c.json', recipe())]);
  assert.equal(r.status, 0, r.stderr);
  const c = JSON.parse(r.stdout);
  assert.equal(c.totalGrams, 100);
  assert.equal(c.perServing.kcal, 190);
  assert.equal(c.total.saturates, null);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'fresh,lab', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--us', 'round']).status, 2);
  assert.equal(run(['render', example, '--labels', 'uk']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
