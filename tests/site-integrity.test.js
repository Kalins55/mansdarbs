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
test('English Records navigation translates all three accordion headings', () => {
  const html = read('index.html');
  const start = html.indexOf('function translateRecordsMenu()');
  const end = html.indexOf('\n(function(){', start);
  const menu = start >= 0 && end > start ? html.slice(start, end) : '';
  assert.ok(menu, 'Records navigation translation function should exist');
  for (const [lv, en] of [
    ['1. Pielāgo uzskaiti savai nozarei', '1. Tailor records to your industry'],
    ['2. Vienkārša ienākumu un izdevumu atskaite', '2. Simple income and expense report'],
    ['3. Rēķina izveide', '3. Create an invoice']
  ]) {
    assert.ok(menu.includes(lv), 'Missing Latvian source label: ' + lv);
    assert.ok(menu.includes(en), 'Missing English label: ' + en);
  }
  assert.ok(menu.includes('const nextValue=english?en:lv'));
});
test('Deployed Worker copy translates all three English Records accordion headings', () => {
  const html = read('public/index.html');
  const start = html.indexOf('function translateRecordsMenu()');
  const end = html.indexOf('\n(function(){', start);
  const menu = start >= 0 && end > start ? html.slice(start, end) : '';
  assert.ok(menu, 'Deployed Records navigation translation function should exist');
  for (const [lv, en] of [
    ['1. Pielāgo uzskaiti savai nozarei', '1. Tailor records to your industry'],
    ['2. Vienkārša ienākumu un izdevumu atskaite', '2. Simple income and expense report'],
    ['3. Rēķina izveide', '3. Create an invoice']
  ]) {
    assert.ok(menu.includes(lv), 'Deployed copy is missing Latvian source label: ' + lv);
    assert.ok(menu.includes(en), 'Deployed copy is missing English label: ' + en);
  }
  assert.ok(menu.includes('const nextValue=english?en:lv'));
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
  assert.ok(
      html.includes("const normalized=String(value??'').trim().replace(") && html.includes(".replace(',','.')"),
    'Worker invoice parser should remove spaces and normalize comma decimals'
  );
  assert.match(
    html,
    /return normalized===''\?0:Number\(normalized\)/,
    'Worker invoice parser should convert normalized amounts to numbers and treat empty values as zero'
  );
});

test('Deployed SIA transaction amount accepts Latvian decimal commas', () => {
  const html = read('public/index.html');
  assert.match(
    html,
    /id="siaTxAmount" type="text" inputmode="decimal" autocomplete="off"/,
    'SIA amount should preserve comma input from mobile decimal keyboards'
  );
  assert.match(
    html,
    /amount=invoiceDecimal\(document\.getElementById\('siaTxAmount'\)\.value\)/,
    'SIA transaction amounts should use the shared comma-and-dot decimal parser'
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

test('Both deployed entry points accept comma-decimal amounts in the regular records form', () => {
  for (const relativePath of ['index.html', 'public/index.html']) {
    const html = read(relativePath);
    assert.match(
      html,
      /id="amount" type="text" inputmode="text"[^>]*autocomplete="off" autocapitalize="off" spellcheck="false"/,
      relativePath + ' should use a text keyboard for decimal-comma input'
    );
    assert.ok(
      html.includes("const normalized=String(value??'').trim().replace(") &&
        html.includes(".replace(',','.')"),
      relativePath + ' should normalize spaces and comma decimals'
    );
    assert.ok(
      html.includes("const parsedAmount=raw===''?0:parseEuroAmount(raw),amount=Number.isFinite(parsedAmount)?parsedAmount:0;"),
      relativePath + ' should use the decimal parser for live tax warnings'
    );
    assert.ok(
      html.includes("const amount=parseEuroAmount(document.getElementById('amount').value),date="),
      relativePath + ' should use the decimal parser when saving a record'
    );
  }
});;


test('Closed VID and contextual helper overlays cannot intercept application clicks', () => {
  for (const relativePath of ['index.html', 'public/index.html']) {
    const html = read(relativePath);
    assert.ok(html.includes('#mansdarbs-vid-assistant{display:none!important;visibility:hidden!important;pointer-events:none!important}'),
      relativePath + ' must keep the VID helper non-interactive while closed');
    assert.ok(html.includes('#mansdarbs-vid-assistant.mva-open{display:block!important;visibility:visible!important;pointer-events:auto!important}'),
      relativePath + ' must explicitly enable the VID helper only while open');
    assert.ok(html.includes('root.hidden=true;') && html.includes('root.inert=true;'),
      relativePath + ' must initialize the VID helper as hidden and inert');
    assert.ok(html.includes("root.classList.add('mva-open');root.inert=false;"),
      relativePath + ' must enable the helper when opened');
    assert.ok(html.includes("root.classList.remove('mva-open');root.hidden=true;root.inert=true;"),
      relativePath + ' must disable the helper when closed');
    assert.ok(html.includes("assistant.classList.remove('mva-open');") && html.includes('assistant.hidden=true;') && html.includes('assistant.inert=true;'),
      relativePath + ' must disable the helper before navigation');
    assert.ok(html.includes('#mansdarbsContextHelp[hidden],.md-context-help[hidden]{display:none!important;visibility:hidden!important;pointer-events:none!important}'),
      relativePath + ' must prevent hidden contextual help from receiving taps');
  }
});
