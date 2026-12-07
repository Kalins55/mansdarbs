/**
 * Minutoo — Estonian OÜ distributed-profit tax helper.
 *
 * Calculates corporate income tax on a NET distribution paid to the
 * shareholder. Estonia's 2026 rate is 22/78 of the net amount distributed.
 *
 * This does NOT calculate payroll, retained-profit tax, VAT, fringe benefits,
 * liquidation payments or determine whether a distribution is legally allowed.
 * Official reference: docs/minutoo-estonia-implementation-checklist.md
 * EMTA tax rates: https://www.emta.ee/en/private-client/taxes-and-payment/declaration-income/tax-rates
 * Last checked against project research: 2026-12-07.
 */

function toCents(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new TypeError("netDistribution must be a finite, non-negative number");
  }
  const cents = Math.round((amount + Number.EPSILON) * 100);
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError("netDistribution is outside the supported range");
  }
  return cents;
}

/**
 * @param {{ netDistribution: number }} input Net amount to be paid to the shareholder, in euros.
 * @returns {{ netDistribution: number, corporateTaxRate: string, corporateTax: number, totalCompanyOutflow: number, netCents: number, taxCents: number, totalCents: number }}
 */
export function calculateOüDistributionTax({ netDistribution } = {}) {
  const netCents = toCents(netDistribution);
  const taxCents = Math.round((netCents * 22) / 78);
  const totalCents = netCents + taxCents;

  return Object.freeze({
    netDistribution: netCents / 100,
    corporateTaxRate: "22/78",
    corporateTax: taxCents / 100,
    totalCompanyOutflow: totalCents / 100,
    netCents,
    taxCents,
    totalCents,
  });
}
