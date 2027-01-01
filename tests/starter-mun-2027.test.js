const test = require('node:test');
const assert = require('node:assert/strict');
const starterMun = require('../starter-mun-2027.js');

function eligibleInput(overrides = {}) {
  return {
    activityRegisteredNow: false,
    registeredInPriorTwoTaxYears: false,
    hasOtherEconomicActivity: false,
    hasEmployees: false,
    usesIncomeAccount: true,
    annualTurnover: 12000,
    customerTypes: ['private_non_business'],
    vatStatus: 'none',
    ...overrides
  };
}

test('starter MUN is not available before 1 April 2027', () => {
  const result = starterMun.evaluate(eligibleInput(), '2027-03-31');
  assert.equal(result.status, 'not_yet_available');
  assert.equal(result.availableFrom, '2027-04-01');
});

test('eligible person at exact €12,000 limit gets 10% turnover estimate', () => {
  const result = starterMun.evaluate(eligibleInput(), '2027-04-01');
  assert.equal(result.status, 'eligible');
  assert.equal(result.eligible, true);
  assert.equal(result.estimatedTax, 1200);
  assert.equal(result.rate, 0.1);
  assert.match(result.socialInsuranceNote, /tikai IIN/);
  assert.match(result.socialInsuranceNote, /netiek veiktas VSAOI/);
});

test('turnover above €12,000 is not eligible', () => {
  const result = starterMun.evaluate(eligibleInput({ annualTurnover: 12000.01 }), '2027-04-01');
  assert.equal(result.status, 'not_eligible');
  assert.match(result.reasons.join(' '), /12 000 EUR/);
});

test('registered activity now or in either prior tax year disqualifies', () => {
  for (const override of [
    { activityRegisteredNow: true },
    { registeredInPriorTwoTaxYears: true }
  ]) {
    assert.equal(starterMun.evaluate(eligibleInput(override), '2027-04-01').status, 'not_eligible');
  }
});

test('business customers and other simultaneous economic activity disqualify', () => {
  assert.equal(starterMun.evaluate(eligibleInput({ customerTypes: ['private_non_business', 'company'] }), '2027-04-01').status, 'not_eligible');
  assert.equal(starterMun.evaluate(eligibleInput({ hasOtherEconomicActivity: true, hasOnlyDeclaredPropertyRental: false }), '2027-04-01').status, 'not_eligible');
});

test('declared rental of own property is the only permitted concurrent activity exception', () => {
  assert.equal(starterMun.evaluate(eligibleInput({ hasOtherEconomicActivity: true, hasOnlyDeclaredPropertyRental: true }), '2027-04-01').status, 'eligible');
  assert.equal(starterMun.evaluate(eligibleInput({ hasOtherEconomicActivity: true, hasOnlyDeclaredPropertyRental: false }), '2027-04-01').status, 'not_eligible');
});

test('employees and missing income-account routing disqualify', () => {
  assert.equal(starterMun.evaluate(eligibleInput({ hasEmployees: true }), '2027-04-01').status, 'not_eligible');
  assert.equal(starterMun.evaluate(eligibleInput({ usesIncomeAccount: false }), '2027-04-01').status, 'not_eligible');
});

test('special VAT registration under section 139.2 is accepted, ordinary VAT registration is not', () => {
  assert.equal(starterMun.evaluate(eligibleInput({ vatStatus: 'special_139_2' }), '2027-04-01').status, 'eligible');
  assert.equal(starterMun.evaluate(eligibleInput({ vatStatus: 'ordinary' }), '2027-04-01').status, 'not_eligible');
});

test('unknown or missing answers never produce an automatic eligibility approval', () => {
  const result = starterMun.evaluate({ annualTurnover: 1000 }, '2027-04-01');
  assert.equal(result.status, 'needs_information');
  assert.equal(result.eligible, null);
  assert.ok(result.missing.length > 0);
});

test('negative and non-numeric turnover are rejected', () => {
  for (const annualTurnover of [-1, 'abc']) {
    assert.equal(starterMun.evaluate(eligibleInput({ annualTurnover }), '2027-04-01').status, 'not_eligible');
  }
});

test('exact date boundary is inclusive from 1 April 2027', () => {
  assert.equal(starterMun.evaluate(eligibleInput(), '2027-04-01').status, 'eligible');
});

test('missing concurrent-activity details remain unresolved rather than being auto-rejected', () => {
  const input = eligibleInput({ hasOtherEconomicActivity: true });
  const result = starterMun.evaluate(input, '2027-04-01');
  assert.equal(result.status, 'needs_information');
  assert.equal(result.eligible, null);
  assert.deepEqual(result.missing, ['hasOnlyDeclaredPropertyRental']);
  assert.equal(result.reasons.length, 0);
});

test('other concurrent activity is reported only once', () => {
  const result = starterMun.evaluate(eligibleInput({
    hasOtherEconomicActivity: true,
    hasOnlyDeclaredPropertyRental: false
  }), '2027-04-01');
  assert.equal(result.status, 'not_eligible');
  assert.equal(result.reasons.length, 1);
});
