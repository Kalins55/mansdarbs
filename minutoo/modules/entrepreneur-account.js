/**
 * Minutoo — Estonian entrepreneur account (ettevõtluskonto) calculator.
 *
 * This is a standalone calculation prototype, not a tax filing tool.
 * Rates reflect the EMTA 2026 guidance: 20% base tax, increased by
 * the funded-pension contribution rate (2%, 4% or 6%).
 *
 * Official reference: https://www.emta.ee/en/private-client/taxes-and-payment/taxable-income/entrepreneur-account
 * Related EMTA overview: https://www.emta.ee/en/business-client
 * Reference checklist: docs/minutoo-estonia-implementation-checklist.md
 * Last checked against project research: 2026-12-07.
 *
 * Important: business expenses are not deductible from entrepreneur-account
 * receipts. Do not use this calculator for FIE or OÜ taxation.
 */

const TAX_RATES = Object.freeze({
  0: 20,
  2: 22,
  4: 24,
  6: 26,
});

function toCents(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new TypeError("grossAmount must be a finite, non-negative number");
  }

  const cents = Math.round((amount + Number.EPSILON) * 100);
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError("grossAmount is outside the supported range");
  }
  return cents;
}

/**
 * Calculate the total entrepreneur-account tax and net amount.
 *
 * @param {{ grossAmount: number, pensionRate?: 0|2|4|6 }} input
 * @returns {{
 *   grossAmount: number,
 *   pensionRate: number,
 *   taxRate: number,
 *   taxAmount: number,
 *   netAmount: number,
 *   grossCents: number,
 *   taxCents: number,
 *   netCents: number,
 *   expensesDeductible: false
 * }}
 */
export function calculateEntrepreneurAccountTax({ grossAmount, pensionRate = 0 } = {}) {
  if (!Object.hasOwn(TAX_RATES, pensionRate)) {
    throw new RangeError("pensionRate must be one of 0, 2, 4 or 6");
  }

  const grossCents = toCents(grossAmount);
  const taxRate = TAX_RATES[pensionRate];
  const taxCents = Math.round((grossCents * taxRate) / 100);
  const netCents = grossCents - taxCents;

  return Object.freeze({
    grossAmount: grossCents / 100,
    pensionRate,
    taxRate,
    taxAmount: taxCents / 100,
    netAmount: netCents / 100,
    grossCents,
    taxCents,
    netCents,
    expensesDeductible: false,
  });
}

export const ENTREPRENEUR_ACCOUNT_TAX_RATES = TAX_RATES;
