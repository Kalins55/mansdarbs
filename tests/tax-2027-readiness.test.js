const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
// Guard the source copy and the Cloudflare static-assets entry point together.
const pages = ['index.html', 'public/index.html'];

for (const page of pages) {
  test(page + ' defaults to 2027 tax values while retaining 2026 selection', () => {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    assert.match(html, /<option value="2026">2026<\/option><option value="2027" selected>2027<\/option>/);
    assert.match(html, /function annualTaxFreeMinimum\(year\)\{return Number\(year\)===2027\?6840:6600\}/);
    assert.match(html, /function vsaoiMinimum\(\)\{return vsaoiYear\(\)===2027\?820:780\}/);
    assert.match(html, /id="contributionBase" type="number" min="820" step="0\.01" inputmode="decimal" value="820"/);
    assert.match(html, /id="annualAllowance" type="number" min="0" step="0\.01" inputmode="decimal" value="6840"/);
    assert.match(html, /id="regimeAllowance" type="number" min="0" step="0\.01" inputmode="decimal" value="6840"/);
    assert.match(html, /id="starterMun2027Info"/);
    assert.match(html, /2027\. gada 1\. aprīļa/);
    assert.match(html, /12 000 € gada apgrozījumu/);
    assert.match(html, /Vienlaikus nedrīkst veikt citu saimniecisko darbību, izņemot paziņotu sava īpašuma izīrēšanu vai iznomāšanu/);
    assert.match(html, /iesācēju MUN 10% ietver tikai IIN/);
    assert.doesNotMatch(html, /Ja mēneša peļņa ir zem 780 €[\s\S]{0,500}Ja peļņa sasniedz vismaz 780 €/);
  });
}

test('starter MUN public copy is identical to the tested rules module', () => {
  const source = fs.readFileSync(path.join(root, 'starter-mun-2027.js'), 'utf8');
  const deployed = fs.readFileSync(path.join(root, 'public', 'starter-mun-2027.js'), 'utf8');
  assert.equal(deployed, source);
});


test('2027 tax rules document distinguishes enacted starter MUN from later proposals', () => {
  const rules = fs.readFileSync(path.join(root, 'docs', '2027-tax-rules.md'), 'utf8');
  assert.match(rules, /Pēdējā pārbaude: 2027-01-02/);
  assert.match(rules, /iesācēju MUN 10% režīms no 2027-04-01 nav tikai budžeta priekšlikums/);
  assert.match(rules, /Saeimas pieņemtais regulējums/);
  assert.doesNotMatch(rules, /2027\. gada budžets vēl ir tehniskā budžeta režīmā/);
  assert.doesNotMatch(rules, /iesācēju MUN apgrozījuma sliekšņa palielināšana no 12 000 EUR līdz 30 000 EUR/);
});


test('IIN deduction uses actually paid VSAOI, not the quarterly contribution estimate', () => {
  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    assert.match(html, /Faktiski samaksātā VSAOI IIN atskaitījumam/);
    assert.match(html, /Ceturkšņu aprēķinu prognoze \(nav maksājuma apliecinājums\)/);
    assert.match(html, /const key='mansdarbs_vsaoi_iin_paid_'\+vsaoiYear\(\)/);
    assert.doesNotMatch(html, /toggleManualVsaoiIin/);
  }
});
