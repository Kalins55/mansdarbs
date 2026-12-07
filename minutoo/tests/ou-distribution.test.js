import test from "node:test";
import assert from "node:assert/strict";
import { calculateOüDistributionTax } from "../modules/ou-distribution.js";

test("calculates 22/78 corporate tax on a net distribution", () => {
  const result = calculateOüDistributionTax({ netDistribution: 78 });
  assert.equal(result.corporateTax, 22);
  assert.equal(result.totalCompanyOutflow, 100);
});

test("rounds the tax to cents", () => {
  const result = calculateOüDistributionTax({ netDistribution: 10 });
  assert.equal(result.corporateTax, 2.82);
  assert.equal(result.totalCompanyOutflow, 12.82);
});

test("zero distribution produces zero tax", () => {
  const result = calculateOüDistributionTax({ netDistribution: 0 });
  assert.equal(result.corporateTax, 0);
  assert.equal(result.totalCompanyOutflow, 0);
});

test("rejects invalid distributions", () => {
  for (const netDistribution of [-1, NaN, Infinity, "78", null]) {
    assert.throws(
      () => calculateOüDistributionTax({ netDistribution }),
      TypeError,
    );
  }
});

test("rejects amounts beyond safe cent precision", () => {
  assert.throws(
    () => calculateOüDistributionTax({ netDistribution: Number.MAX_SAFE_INTEGER }),
    RangeError,
  );
});
