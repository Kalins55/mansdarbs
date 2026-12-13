import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..');
const output = join(here, 'dist');

await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'app'), { recursive: true });

// The start page and app are deployed together as one independent Minutoo site.
const startPage = await readFile(join(here, 'index.html'), 'utf8');
await writeFile(
  join(output, 'index.html'),
  startPage.replaceAll('../index.html#', './app/index.html#'),
  'utf8'
);

await copyFile(join(repoRoot, 'index.html'), join(output, 'app', 'index.html'));
for (const asset of ['manifest.webmanifest', 'icon.svg', 'sw.js']) {
  await copyFile(join(repoRoot, asset), join(output, 'app', asset));
}

console.log('Minutoo site built in minutoo/dist');
