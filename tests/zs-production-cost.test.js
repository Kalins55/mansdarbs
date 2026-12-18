const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'zs-production-cost.js'), 'utf8');

test('Z/S production costs are stored separately from tax and transaction records', () => {
  assert.match(source, /mansdarbs_zs_production_costs_v1/);
  assert.doesNotMatch(source, /mansdarbs_zs_records_v1/);
  assert.match(source, /mansdarbs_zs_production_costs_v1[\\s\\S]*?localStorage/);
});

test('production cost calculator covers core crop inputs and unit cost outputs', () => {
  for (const field of ['fuel', 'seed', 'fertilizer', 'protection', 'repairs', 'drying', 'rent', 'other']) {
    assert.match(source, new RegExp(field));
  }
  assert.match(source, /money\\(sum\\/area\\)/);
  assert.match(source, /money\\(sum\\/yieldT\\)/);
  assert.match(source, /CSV eksports/);
});

test('decimal input accepts Latvian comma notation', () => {
  assert.match(source, /replace\\(',',\\s*'\\.'\\)/);
});

test('season comparison groups crop seasons and compares cost per hectare', () => {
  assert.match(source, /Pašizmaksas izmaiņas starp pēdējām sezonām/);
  assert.match(source, /toLocaleLowerCase\\('lv'\\)/);
  assert.match(source, /now-before/);
  assert.match(source, /pct\\.toFixed\\(1\\)/);
});

test('optional crop sale price estimates revenue and margin without changing tax records', () => {
  assert.match(source, /zpcSalePrice/);
  assert.match(source, /yieldT\\*price/);
  assert.match(source, /revenue-sum/);
  assert.match(source, /Plānotie ieņēmumi/);
  assert.match(source, /'Ieņēmumi EUR','Atlikums bez atbalsta EUR'/);
});

test('crop profitability ranks only seasons with complete harvest and sale-price data', () => {
  assert.match(source, /Kultūru rentabilitāte · atlikums pēc izmaksām/);
  assert.match(source, /r\\.yieldT===null/);
  assert.match(source, /r\\.salePrice===null/);
  assert.match(source, /b\\.perHa-a\\.perHa/);
  assert.match(source, /Nav pietiekamu datu salīdzinājumam/);
  assert.match(source, /money\\(r\\.perHa\\)/);
});

test('Z/S support payments are separate from crop sales margin', () => {
  assert.match(source, /zpcSupport/);
  assert.match(source, /Atlikums bez atbalsta/);
  assert.match(source, /Atbalsta maksājumi/);
  assert.match(source, /Atlikums ar atbalstu/);
  assert.match(source, /marginWithSupport/);
  assert.match(source, /Atlikums bez atbalsta EUR/);
  assert.match(source, /Atlikums ar atbalstu EUR/);
  assert.match(source, /r\\.support\\?\\?0/);
  assert.match(source, /money\\(r\\.perHaWithSupport\\)/);
  assert.match(source, /money\\(r\\.marginWithSupport\\)/);

});
