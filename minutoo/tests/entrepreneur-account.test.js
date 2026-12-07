import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateEntrepreneurAccountTax,
  ENTREPRENEUR_ACCOUNT_TAX_RATES,
} from "../modules/entrepreneur-account.js";

test("uses the four EMTA entrepreneur-account total tax rates", () => {
  assert.deepEqual(ENTREPRENEUR_ACCOUNT_TAX_RATES, {
    0: 20,
    2: 22,
    4: 24,
    6: 26,
  });
});

test("calculates the default 20% tax and net amount", () => {
  assert.deepEqual(
    calculateEntrepreneurAccountTax({ grossAmount: 100 }),
    {
      grossAmount: 100,
      pensionRate: 0,
      taxRate: 20,
      taxAmount: 20,
      netAmount: 80,
      grossCents: 10000,
      taxCents: 2000,
      netCents: 8000,
      expensesDeductible: false,
    },
  );
});

test("applies the selected funded-pension rate", () => {
  const result = calculateEntrepreneurAccountTax({
    grossAmount: 100,
    pensionRate: 4,
  });
  assert.equal(result.taxRate, 24);
  assert.equal(result.taxAmount, 24);
  assert.equal(result.netAmount, 76);
});

test("rounds tax to cents", () => {
  const result = calculateEntrepreneurAccountTax({
    grossAmount: 10.01,
    pensionRate: 2,
  });
  assert.equal(result.grossCents, 1001);
  assert.equal(result.taxCents, 220);
  assert.equal(result.netCents, 781);
});

test("does not allow expenses to be deducted", () => {
  assert.equal(
    calculateEntrepreneurAccountTax({ grossAmount: 500 }).expensesDeductible,
    false,
  );
});

test("rejects invalid amounts", () => {
  for (const grossAmount of [-1, NaN, Infinity, "100", null]) {
    assert.throws(
      () => calculateEntrepreneurAccountTax({ grossAmount }),
      TypeError,
    );
  }
});

test("rejects unsupported pension contribution rates", () => {
  assert.throws(
    () => calculateEntrepreneurAccountTax({ grossAmount: 100, pensionRate: 3 }),
    RangeError,
  );
});

test("rejects amounts beyond safe cent precision", () => {
  assert.throws(
    () => calculateEntrepreneurAccountTax({ grossAmount: Number.MAX_SAFE_INTEGER }),
    RangeError,
  );
});
