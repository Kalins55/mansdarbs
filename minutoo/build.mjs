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
const unitTests = await Promise.all([
  'amount-keyboard.test.js',
  'entrepreneur-account.test.js',
  'ou-distribution.test.js',
].map(name => readFile(join(here, 'tests', name), 'utf8')));
assert.ok(unitTests.every(source => source.includes('node:test')), 'All Minutoo unit-test files must be present.');
const languageKey = "minutoo_language_v1";

assert.ok(startPage.includes('id="languageCycle"'), 'Start page must have the one-tap language cycle.');
assert.ok(startPage.includes(languageKey), 'Start page must persist the selected language.');
assert.ok(startPage.includes("lang=lang==='et'?'en':lang==='en'?'lv':'et'"), 'Start page must cycle ET → EN → LV → ET.');
assert.ok(appPage.includes(languageKey), 'Main app must share the same language preference.');
assert.ok(appPage.includes("lang=lang==='et'?'en':lang==='en'?'lv':'et'"), 'Main app must cycle ET → EN → LV → ET.');
assert.ok(appPage.includes('id="langBtn"'), 'Main app must expose its language-cycle button.');
assert.ok(appPage.includes("localStorage.setItem('minutoo_language_v1',lang)"), 'Main app must persist the selected language.');
assert.ok(startPage.includes('data-lv="Dzīvo vai strādā Latvijā?'), 'Landing page must explain Latvian tax-residency obligations in Latvian.');
assert.ok(startPage.includes('data-en="Live or work in Latvia?'), 'Landing page must explain Latvian tax-residency obligations in English.');
assert.ok(startPage.includes('data-et="Elad või töötad Lätis?'), 'Landing page must explain Latvian tax-residency obligations in Estonian.');
assert.ok(appPage.includes('setAttribute(\'aria-label\',lang===\'et\'?\'Switch language to English\''), 'Main language switch must announce its next language to assistive technology.');
const translatedElements = [...appPage.matchAll(/<[^>]*\bdata-et=[^>]*>/g)].map(match => match[0]);
assert.ok(translatedElements.every(tag => /\bdata-en=/.test(tag) && /\bdata-lv=/.test(tag)), 'Every explicitly translated app element must include ET, EN and LV text.');
const dictionaryStart = appPage.indexOf('const LV={');
const dictionaryEnd = appPage.indexOf('const t=', dictionaryStart);
assert.ok(dictionaryStart >= 0 && dictionaryEnd > dictionaryStart, 'Latvian dynamic-message dictionary must exist.');
const lvDictionary = appPage.slice(dictionaryStart, dictionaryEnd);
const lvKeys = new Set([...lvDictionary.matchAll(/"((?:\\.|[^"])*)"\s*:/g)].map(match => match[1]));
const dynamicMessages = [...appPage.matchAll(/t\('((?:\\.|[^'])*)','((?:\\.|[^'])*)'\)/g)].map(match => match[1]);
assert.ok(dynamicMessages.every(message => lvKeys.has(message)), 'Every dynamic app message must have a Latvian translation.');

assert.ok((startPage.match(/\.\.\/index\.html#/g) || []).length >= 3, 'Start-page business links must point to the source app route.');

const deployStartPage = startPage.replaceAll('../index.html#', './app/index.html#');
assert.ok(!deployStartPage.includes('../index.html#'), 'No source-repository-relative app links may remain.');
await writeFile(join(output, 'index.html'), deployStartPage, 'utf8');
await writeFile(join(output, 'app', 'index.html'), appPage, 'utf8');

for (const asset of ['manifest.webmanifest', 'icon.svg', 'sw.js']) {
  await copyFile(join(repoRoot, asset), join(output, 'app', asset));
}

console.log('Minutoo site built and checked in minutoo/dist');
