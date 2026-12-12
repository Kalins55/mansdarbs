const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function checkLocalScripts(html, baseDirectory) {
  const sources = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]);
  for (const source of sources) {
    if (/^(?:[a-z]+:)?\/\//i.test(source) || source.startsWith('data:')) continue;
    const pathname = source.split(/[?#]/, 1)[0];
    assert.ok(
      fs.existsSync(path.join(baseDirectory, pathname)),
      'Missing local script referenced by HTML: ' + source
    );
  }
}

function checkSocialPreview(html, baseDirectory) {
  const match = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
  assert.ok(match, 'Open Graph image metadata is missing');
  const url = new URL(match[1]);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.hostname, 'mansdarbs.eu');
  assert.ok(
    fs.existsSync(path.join(baseDirectory, url.pathname.replace(/^\//, ''))),
    'Open Graph image file is missing: ' + url.pathname
  );
  assert.match(html, /<meta\s+property=["']og:image:type["']\s+content=["']image\/(?:png|jpeg)["']/i);
}

test('Cloudflare Pages English Records labels avoid redundant DOM mutations', () => {
  const html = read('index.html');
  assert.match(
    html,
    /const nextValue=english\?en:lv;\s*if\(node\.nodeValue!==nextValue\)node\.nodeValue=nextValue;/,
    'The deployed Pages entry point should only rewrite Records labels when the language actually changes'
  );
});
test('Invoice expense amount keeps the iPhone-friendly text keyboard and accepts comma decimals', () => {
  const html = read('index.html');
  assert.match(
    html,
    /data-expense-amount type="text" inputmode="text" autocomplete="off"/,
    'Invoice expense amount should use a text keyboard rather than the numeric keypad'
  );
  assert.match(
    html,
    /replace\(',', '\.'\)\)\|\|0/,
    'Invoice expense amounts should normalize comma decimals before calculation'
  );
});

test('Worker invoice expense amount uses a text keyboard and normalizes decimal separators', () => {
  const html = read('public/index.html');
  assert.match(
    html,
    /data-expense-amount type="text" inputmode="text" autocomplete="off"/,
    'The deployed invoice expense field should keep the iPhone-friendly text keyboard'
  );
  assert.match(
    html,
    /function invoiceDecimal\(value\)/,
    'Worker invoice amounts should use the shared decimal parser'
  );
  assert.match(
    html,
    /replace\(/,
    'Worker invoice decimal parser should normalize input'
  );
});

test('Cloudflare Pages root references existing local scripts and a real PNG share image', () => {
  const html = read('index.html');
  checkLocalScripts(html, root);
  checkSocialPreview(html, root);
  assert.ok(fs.existsSync(path.join(root, 'functions/api/vid-assistant.js')));
  assert.ok(fs.existsSync(path.join(root, 'funding-discovery.js')));
  assert.ok(fs.existsSync(path.join(root, 'funding-ui.js')));
  assert.match(html, /id=\"fundingSection\"/);
  assert.ok(fs.existsSync(path.join(root, 'funding-programs.json')));
  assert.ok(fs.existsSync(path.join(root, 'funding-sources.json')));
});

test('Worker static-assets copy references existing local scripts and a real PNG share image', () => {
  const publicDirectory = path.join(root, 'public');
  const html = read('public/index.html');
  checkLocalScripts(html, publicDirectory);
  checkSocialPreview(html, publicDirectory);
  assert.ok(fs.existsSync(path.join(publicDirectory, 'funding-discovery.js')));
  assert.ok(fs.existsSync(path.join(publicDirectory, 'funding-ui.js')));
  assert.match(html, /id=\"fundingSection\"/);
  assert.ok(fs.existsSync(path.join(publicDirectory, 'funding-programs.json')));
  assert.ok(fs.existsSync(path.join(publicDirectory, 'funding-sources.json')));
});
