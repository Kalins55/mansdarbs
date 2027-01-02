const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const publicHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');

function extractFunction(name) {
  const start = html.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('Missing function: ' + name);
  const brace = html.indexOf('{', start);
  let depth = 0, quote = null, escaped = false;
  for (let i = brace; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch.charCodeAt(0) === 92) escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '\`') { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return html.slice(start, i + 1);
    }
  }
  throw new Error('Unclosed function: ' + name);
}

function createHarness() {
  const elements = {
    profit1: { value: '0' }, profit2: { value: '0' }, profit3: { value: '0' },
    contributionBase: { value: '780', min: '780' }, contributionBaseHelp: { textContent: '' }, vsaoiYear: { value: '2026' }, contributionStatus: { value: 'standard' },
    vsaoiActivityType: { value: 'ordinary' }, vsaoiQuarter: { value: '1' },
    vsaoiActivityHelp: { textContent: '' }, vsaoiMixedWarning: { style: {} }, vsaoiPensionerWarning: { style: {} },
    vsaoiResult: { innerHTML: '' }, annualProfit: { value: '' }, annualVsaoi: { value: '' }, annualVsaoiEstimate: { value: '' }
  };
  const storage = new Map();
  const alerts = [];
  const document = {
    documentElement: { lang: 'lv' },
    getElementById(id) {
      if (!elements[id]) throw new Error('Unexpected element: ' + id);
      return elements[id];
    }
  };
  const localStorage = {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key)
  };
  const money = value => Number(value).toFixed(2) + ' €';
  const uiText = lv => lv;
  const alert = message => alerts.push(message);
  const source = [
    extractFunction('vsaoiYear'),
    extractFunction('vsaoiMinimum'),
    extractFunction('vsaoiQuarterKey'),
    extractFunction('loadVsaoiQuarter'),
    extractFunction('toggleVsaoiActivity'),
    extractFunction('syncIinFromVsaoi'),
    extractFunction('calculateVsaoi'),
    extractFunction('saveManualVsaoiIin')
  ].join('\n') + '\nreturn { calculateVsaoi, saveManualVsaoiIin, loadVsaoiQuarter };';
  const api = new Function('document', 'localStorage', 'money', 'uiText', 'alert', source)(
    document, localStorage, money, uiText, alert
  );
  function runQuarter(quarter, values, activity = 'ordinary', status = 'standard') {
    elements.vsaoiQuarter.value = String(quarter);
    elements.vsaoiActivityType.value = activity;
    elements.contributionStatus.value = status;
    values.forEach((value, i) => { elements['profit' + (i + 1)].value = String(value); });
    api.calculateVsaoi();
    const saved = storage.get('mansdarbs-vsaoi-' + elements.vsaoiYear.value + '-q' + quarter);
    return saved ? JSON.parse(saved) : null;
  }
  return {
    elements, storage, alerts, runQuarter,
    saveManual: api.saveManualVsaoiIin,
    loadQuarter: api.loadVsaoiQuarter
  };
}

test('published homepage includes the same 2026/2027 VSAOI year selector and threshold', () => {
  assert.match(publicHtml, /id="vsaoiYear"/);
  assert.match(publicHtml, /function vsaoiMinimum\(\)\{return vsaoiYear\(\)===2027\?820:780\}/);
  assert.match(publicHtml, /const base=profit>=minimum\?Math\.min\(profit,chosenBase\):0/);
});

test('switching tax year updates the VSAOI input minimum and default base', () => {
  const h = createHarness();
  h.elements.vsaoiYear.value = '2027';
  h.loadQuarter();
  assert.equal(h.elements.contributionBase.min, '820');
  assert.equal(h.elements.contributionBase.value, '820');
  assert.match(h.elements.contributionBaseHelp.textContent, /820/);
  h.elements.vsaoiYear.value = '2026';
  h.loadQuarter();
  assert.equal(h.elements.contributionBase.min, '780');
  assert.equal(h.elements.contributionBase.value, '780');
  assert.match(h.elements.contributionBaseHelp.textContent, /780/);
});

test('ordinary activity: monthly 10% and full VSAOI are rounded to cents', () => {
  const h = createHarness();
  const saved = h.runQuarter(1, [500, 1000, 0]);
  assert.deepEqual(saved.rows.map(row => row.total), [50, 264.35, 0]);
  assert.equal(h.elements.annualProfit.value, '1500.00');
  assert.equal(h.elements.annualVsaoiEstimate.value, '314.35');
  assert.equal(h.elements.annualVsaoi.value, '');
});

test('2027 ordinary activity uses €820 threshold and keeps quarters separate by tax year', () => {
  const h = createHarness();
  h.elements.vsaoiYear.value = '2027';
  h.elements.contributionBase.value = '820';
  const saved = h.runQuarter(1, [819.99, 820, 1000]);
  assert.deepEqual(saved.rows.map(row => row.base), [0, 820, 820]);
  assert.deepEqual(saved.rows.map(row => row.total), [82, 254.77, 272.77]);
  assert.equal(h.storage.get('mansdarbs-vsaoi-2027-q1') !== undefined, true);
  assert.equal(h.storage.has('mansdarbs-vsaoi-2026-q1'), false);
});

test('2026 ordinary activity: no minimum top-up below €780 and exact threshold boundary', () => {
  const h = createHarness();
  const saved = h.runQuarter(1, [100, 779.99, 780]);
  assert.deepEqual(saved.rows.map(row => row.total), [10, 78, 242.35]);
  assert.deepEqual(saved.rows.map(row => row.base), [0, 0, 780]);
  assert.deepEqual(saved.rows.map(row => row.pension), [10, 78, 0]);
});

test('agricultural annual mode: VID example with three months over €780', () => {
  const h = createHarness();
  const saved = h.runQuarter(3, [800, 790, 785], 'annual_special');
  assert.equal(saved.rows.reduce((sum, row) => sum + row.total, 0), 727.05);
  assert.equal(h.elements.annualProfit.value, '2375.00');
  assert.equal(h.elements.annualVsaoiEstimate.value, '730.55');
  assert.equal(h.elements.annualVsaoi.value, '');
  assert.match(h.elements.vsaoiResult.innerHTML, /35\.00 €/);
  assert.match(h.elements.vsaoiResult.innerHTML, /3\.50 €/);
});

test('agricultural annual mode includes loss-making months in the yearly total', () => {
  const h = createHarness();
  h.runQuarter(1, [800, 450, 900], 'annual_special');
  h.runQuarter(2, [-700, 1500, 900], 'annual_special');
  h.runQuarter(3, [2100, 4000, -200], 'annual_special');
  assert.equal(h.elements.annualProfit.value, '9750.00');
  assert.equal(h.elements.annualVsaoiEstimate.value, '1961.10');
  assert.equal(h.elements.annualVsaoi.value, '');
  assert.match(h.elements.vsaoiResult.innerHTML, /5070\.00 €/);
  assert.match(h.elements.vsaoiResult.innerHTML, /507\.00 €/);
});

test('pension-age rate uses 29.36%', () => {
  const h = createHarness();
  const saved = h.runQuarter(1, [1000, 0, 0], 'ordinary', 'pensioner');
  assert.equal(saved.rows[0].full, 229.01);
  assert.equal(saved.rows[0].total, 251.01);
});

test('ordinary mode rejects losses while annual special mode accepts them', () => {
  const h = createHarness();
  assert.equal(h.runQuarter(1, [-100, 0, 0], 'ordinary'), null);
  assert.equal(h.alerts.length, 1);
  const saved = h.runQuarter(1, [-100, 0, 0], 'annual_special');
  assert.equal(saved.rows[0].profit, -100);
  assert.equal(h.elements.annualProfit.value, '-100.00');
});

test('only actually paid VSAOI is used for IIN and the paid amount is saved separately by tax year', () => {
  const h = createHarness();
  h.runQuarter(1, [500, 1000, 0]);
  assert.equal(h.elements.annualVsaoiEstimate.value, '314.35');
  assert.equal(h.elements.annualVsaoi.value, '');
  h.elements.annualVsaoi.value = '250.00';
  h.saveManual();
  h.runQuarter(2, [500, 0, 0]);
  assert.equal(h.elements.annualVsaoi.value, '250');
  assert.equal(h.elements.annualVsaoiEstimate.value, '364.35');
  assert.equal(h.storage.get('mansdarbs_vsaoi_iin_paid_2026'), '250');
  h.elements.vsaoiYear.value = '2027';
  h.elements.contributionBase.value = '820';
  h.loadQuarter(); // mirror the UI tax-year change
  h.runQuarter(1, [100, 0, 0]);
  assert.equal(h.elements.annualVsaoi.value, '');
  assert.equal(h.elements.annualVsaoiEstimate.value, '10.00');
  h.elements.vsaoiYear.value = '2026';
  h.loadQuarter(); // restore the saved payment for the selected tax year
  h.runQuarter(1, [500, 1000, 0]);
  assert.equal(h.elements.annualVsaoi.value, '250');
});

test('pensioner agriculture/IP combination is blocked pending special-status rules', () => {
  const h = createHarness();
  assert.equal(h.runQuarter(3, [800, 790, 785], 'annual_special', 'pensioner'), null);
  assert.equal(h.alerts.length, 1);
});

test('annual sync safely skips malformed saved quarters instead of breaking or producing NaN', () => {
  const h = createHarness();
  h.storage.set('mansdarbs-vsaoi-2026-q1', JSON.stringify({
    activityType: 'ordinary',
    rows: [null, { profit: 'bad', base: 0, full: 0, pension: 0 }, {}]
  }));
  h.storage.set('mansdarbs-vsaoi-2026-q3', '{broken json');
  const saved = h.runQuarter(2, [100, 0, 0]);
  assert.equal(saved.rows[0].total, 10);
  assert.equal(h.elements.annualProfit.value, '100.00');
  assert.equal(h.elements.annualVsaoiEstimate.value, '10.00');
  assert.equal(h.elements.annualVsaoi.value, '');
  assert.doesNotMatch(h.elements.annualProfit.value, /NaN/);
  assert.doesNotMatch(h.elements.annualVsaoiEstimate.value, /NaN/);
  assert.match(h.elements.vsaoiResult.innerHTML, /ceturkšņa saglabātie dati ir nekorekti un netika iekļauti gada kopsummā/);
});

test('2026 and 2027 use the correct annual tax-free minimum', () => {
  const fn = extractFunction('annualTaxFreeMinimum');
  const allowance = new Function(fn + '\nreturn annualTaxFreeMinimum;')();
  assert.equal(allowance(2026), 6600);
  assert.equal(allowance(2027), 6840);
  assert.equal(allowance('2027'), 6840);
  assert.equal(allowance(2028), 6600);
});

test('published calculator applies year-specific IIN allowances and record warnings', () => {
  for (const source of [html, publicHtml]) {
    assert.match(source, /annualTaxFreeMinimum\(vsaoiYear\(\)\)/);
    assert.match(source, /monthlyMinimum=Number\(year\)===2027\?570:550,annualMinimum=annualTaxFreeMinimum\(year\)/);
    assert.match(source, /syncRegimeAllowanceForYear\(\)/);
  }
});



test('view switching exposes exactly the requested page and resets floating overlays', () => {
  for (const source of [html, publicHtml]) {
    assert.match(source, /var ids=\{home:'homeView',calculator:'calculatorView',records:'recordsView'/);
    assert.match(source, /var target=document\.getElementById\(ids\[name\]\)/);
    assert.match(source, /document\.querySelectorAll\('\.view'\)\.forEach\(function\(view\)\{view\.classList\.toggle\('active',view===target\);\}/);
    assert.match(source, /(?:if\(overview\))?overview\.style\.display=panel==='overview'\?'block':'none'/);
    assert.match(source, /if\(name==='calculator'\)showCalculatorPanel\('overview'\)/);
    assert.match(source, /window\.showView=function\(name\)\{[\s\S]{0,100}closeFloatingLayers\(\)/);
    assert.match(source, /document\.querySelectorAll\('\.nav button'\)\.forEach/);
  }
});

test('main and deployed navigation use one delegated click handler without inline duplicate handlers', () => {
  for (const source of [html, publicHtml]) {
    const nav = source.match(/<nav class="nav"[^>]*>[\s\S]*?<\/nav>/);
    assert.ok(nav, 'navigation exists');
    assert.doesNotMatch(nav[0], /onclick=/);
    assert.match(source, /document\.addEventListener\('click',function\(event\)/);
    assert.match(source, /\},true\);\s*\}\)\(\);/);
    assert.match(source, /closest\('\.nav button\[data-view\]'\)/);
    assert.doesNotMatch(source.slice(source.lastIndexOf('Stable navigation:')), /stopImmediatePropagation/);
    assert.match(source, /#mansdarbs-vid-assistant\[hidden\][^}]*display:none!important/);
  }
});


test('2027 pension-age rate uses the 2027 €820 minimum base', () => {
  const h = createHarness();
  h.elements.vsaoiYear.value = '2027';
  h.elements.contributionBase.value = '820';
  const saved = h.runQuarter(1, [1000, 0, 0], 'ordinary', 'pensioner');
  assert.equal(saved.rows[0].base, 820);
  assert.equal(saved.rows[0].full, 240.75);
  assert.equal(saved.rows[0].pension, 18);
  assert.equal(saved.rows[0].total, 258.75);
});

test('2027 agricultural annual mode calculates 10% only on annual profit above full VSAOI bases', () => {
  const h = createHarness();
  h.elements.vsaoiYear.value = '2027';
  h.elements.contributionBase.value = '820';
  const saved = h.runQuarter(1, [900, 600, 1000], 'annual_special');
  assert.deepEqual(saved.rows.map(row => row.base), [820, 0, 820]);
  assert.deepEqual(saved.rows.map(row => row.full), [254.77, 0, 254.77]);
  assert.equal(h.elements.annualProfit.value, '2500.00');
  assert.equal(h.elements.annualVsaoiEstimate.value, '595.54');
  assert.equal(h.elements.annualVsaoi.value, '');
  assert.match(h.elements.vsaoiResult.innerHTML, /86\.00 €/);
  assert.match(h.elements.vsaoiResult.innerHTML, /10% pensiju iemaksu aprēķina par gadu/);
  assert.match(h.elements.vsaoiResult.innerHTML, /nākamā gada 23\. janvārim/);
  assert.match(h.elements.vsaoiResult.innerHTML, /Par 4\. ceturksni ziņojums jāiesniedz/);
  assert.match(h.elements.vsaoiResult.innerHTML, /Jaukta saimnieciskā darbība šajā kalkulatorā nav atbalstīta/);
});
