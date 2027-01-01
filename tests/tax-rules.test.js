const test = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../tax-rules.js');

const eligible = {
  individual: true,
  b2cOnly: true,
  annualTurnover: 12000,
  vatStatus: 'none',
  noCurrentOrPriorTwoPeriodsActivity: true,
  noOtherBusiness: true,
  noEmployees: true,
  allIncomeToSdiAccount: true
};

test('beginner MUN is not effective before 1 April 2027', () => {
  assert.equal(rules.isEffective('2027-03-31'), false);
  assert.equal(rules.evaluateBeginnerMunEligibility(eligible, '2027-03-31').eligible, false);
  assert.equal(rules.evaluateBeginnerMunEligibility(eligible, '2027-04-01').eligible, true);
});

test('beginner MUN accepts the exact €12,000 turnover limit', () => {
  assert.equal(rules.evaluateBeginnerMunEligibility(eligible, '2027-04-01').eligible, true);
  assert.equal(rules.evaluateBeginnerMunEligibility({ ...eligible, annualTurnover: 12000.01 }, '2027-04-01').eligible, false);
});

test('all statutory eligibility criteria must be confirmed', () => {
  for (const key of ['individual', 'b2cOnly', 'noCurrentOrPriorTwoPeriodsActivity', 'noOtherBusiness', 'noEmployees', 'allIncomeToSdiAccount']) {
    const result = rules.evaluateBeginnerMunEligibility({ ...eligible, [key]: false }, '2027-04-01');
    assert.equal(result.eligible, false, key);
    assert.ok(result.missing.some(item => item.key === key), key);
  }
});

test('special VAT registration under VAT Law section 139.2 is allowed', () => {
  assert.equal(rules.evaluateBeginnerMunEligibility({ ...eligible, vatStatus: 'special_139_2' }, '2027-04-01').eligible, true);
  assert.equal(rules.evaluateBeginnerMunEligibility({ ...eligible, vatStatus: 'general' }, '2027-04-01').eligible, false);
});

test('IIN Law section 11(12) exception applies only to registration-history and other-activity checks', () => {
  const result = rules.evaluateBeginnerMunEligibility({
    ...eligible,
    noCurrentOrPriorTwoPeriodsActivity: false,
    noOtherBusiness: false,
    incomeUnderIin11_12: true
  }, '2027-04-01');
  assert.equal(result.eligible, true);
  assert.equal(rules.evaluateBeginnerMunEligibility({
    ...eligible, noEmployees: false, incomeUnderIin11_12: true
  }, '2027-04-01').eligible, false);
});

test('10% base tax and additional 15% apply only to turnover from breach date', () => {
  const result = rules.calculateBeginnerMun({ turnover: 10000, turnoverAfterBreach: 2000 });
  assert.deepEqual(result, {
    valid: true, turnover: 10000, baseRate: 0.10, additionalRate: 0.15,
    baseTax: 1000, additionalTax: 300, totalTax: 1300
  });
});

test('beginner MUN calculator rejects invalid or inconsistent turnover values', () => {
  assert.equal(rules.calculateBeginnerMun({ turnover: -1 }).valid, false);
  assert.equal(rules.calculateBeginnerMun({ turnover: 100, turnoverAfterBreach: 101 }).valid, false);
  assert.equal(rules.calculateBeginnerMun({ turnover: 'bad' }).valid, false);
});

test('blank or missing annual turnover is not silently treated as zero', () => {
  assert.equal(rules.evaluateBeginnerMunEligibility({ ...eligible, annualTurnover: '' }, '2027-04-01').eligible, false);
  assert.equal(rules.evaluateBeginnerMunEligibility({ ...eligible, annualTurnover: null }, '2027-04-01').eligible, false);
});

test('root and deployed copies of the 2027 tax modules remain identical and are loaded', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  for (const file of ['tax-rules.js', 'beginner-mun-ui.js']) {
    assert.equal(
      fs.readFileSync(path.join(root, file), 'utf8'),
      fs.readFileSync(path.join(root, 'public', file), 'utf8'),
      file + ' root/public copies must match'
    );
    for (const htmlFile of ['index.html', 'public/index.html']) {
      const html = fs.readFileSync(path.join(root, htmlFile), 'utf8');
      assert.ok(html.includes('src="' + file + '?v=2027.1"'), htmlFile + ' must load ' + file);
    }
  }
});

test('central tax parameters preserve 2026 values and apply 2027 values from the correct year', () => {
  const y26 = rules.getTaxParameters(2026);
  const y27 = rules.getTaxParameters(2027);
  assert.deepEqual([y26.monthlyAllowance, y26.annualAllowance, y26.selfEmployedVsaoiMinimum], [550, 6600, 780]);
  assert.deepEqual([y27.monthlyAllowance, y27.annualAllowance, y27.selfEmployedVsaoiMinimum], [570, 6840, 820]);
  assert.equal(y27.selfEmployedVsaoiRate, 0.3107);
  assert.equal(y27.pensionerVsaoiRate, 0.2936);
  assert.equal(y27.pensionInsuranceRate, 0.10);
  assert.equal(rules.getTaxParameters(2028), null);
});

test('both published calculators delegate year-specific thresholds and rates to the rules module', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  for (const file of ['index.html', 'public/index.html']) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(html, /globalThis\.MansdarbsTaxRules/);
    assert.match(html, /getTaxParameters\(vsaoiYear\(\)\)/);
    assert.match(html, /params\.selfEmployedVsaoiMinimum/);
    assert.match(html, /params\.pensionerVsaoiRate/);
    assert.match(html, /params\.iinFirstBandLimit/);
  }
});
