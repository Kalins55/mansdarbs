import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..');
const output = join(here, 'dist');

await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'app'), { recursive: true });

const startPage = await readFile(join(here, 'index.html'), 'utf8');
const appPage = await readFile(join(repoRoot, 'index.html'), 'utf8');
const languageKey = "minutoo_language_v1";

assert.ok(startPage.includes('id="languageCycle"'), 'Start page must have the one-tap language cycle.');
assert.ok(startPage.includes(languageKey), 'Start page must persist the selected language.');
assert.ok(startPage.includes("lang=lang==='et'?'en':lang==='en'?'lv':'et'"), 'Start page must cycle ET → EN → LV → ET.');
assert.ok(appPage.includes(languageKey), 'Main app must share the same language preference.');
assert.ok(appPage.includes("lang=lang==='et'?'en':lang==='en'?'lv':'et'"), 'Main app must cycle ET → EN → LV → ET.');
assert.ok((startPage.match(/\.\.\/index\.html#/g) || []).length >= 3, 'Start-page business links must point to the source app route.');

const deployStartPage = startPage.replaceAll('../index.html#', './app/index.html#');
assert.ok(!deployStartPage.includes('../index.html#'), 'No source-repository-relative app links may remain.');
await writeFile(join(output, 'index.html'), deployStartPage, 'utf8');
await writeFile(join(output, 'app', 'index.html'), appPage, 'utf8');

for (const asset of ['manifest.webmanifest', 'icon.svg', 'sw.js']) {
  await copyFile(join(repoRoot, asset), join(output, 'app', asset));
}

console.log('Minutoo site built and checked in minutoo/dist');
