(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MansdarbsTaxRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Central year-effective tax parameters. Keep historical years separate.
  const TAX_PARAMETERS = Object.freeze({
    2026: Object.freeze({
      year: 2026, monthlyAllowance: 550, annualAllowance: 6600,
      minimumWage: 780, selfEmployedVsaoiMinimum: 780,
      selfEmployedVsaoiRate: 0.3107, pensionerVsaoiRate: 0.2936,
      pensionInsuranceRate: 0.10,
      iinFirstBandLimit: 105300, iinFirstRate: 0.255,
      iinSecondRate: 0.33, iinAdditionalBandLimit: 200000, iinAdditionalRate: 0.03
    }),
    2027: Object.freeze({
      year: 2027, monthlyAllowance: 570, annualAllowance: 6840,
      minimumWage: 820, selfEmployedVsaoiMinimum: 820,
      selfEmployedVsaoiRate: 0.3107, pensionerVsaoiRate: 0.2936,
      pensionInsuranceRate: 0.10,
      iinFirstBandLimit: 105300, iinFirstRate: 0.255,
      iinSecondRate: 0.33, iinAdditionalBandLimit: 200000, iinAdditionalRate: 0.03
    })
  });

  function getTaxParameters(year) {
    return TAX_PARAMETERS[Number(year)] || null;
  }

  // Rates and eligibility are effective-dated. Do not apply this regime before 2027-04-01.
  const BEGINNER_MUN = Object.freeze({
    effectiveFrom: '2027-04-01',
    rate: 0.10,
    additionalRate: 0.15,
    turnoverLimit: 12000,
    vatSpecialException: '139.2',
    source: 'Mikrouzņēmumu nodokļa likuma 7.^2 pants'
  });

  function isEffective(date) {
    const value = typeof date === 'string' ? date : '';
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= BEGINNER_MUN.effectiveFrom;
  }

  function evaluateBeginnerMunEligibility(input, date) {
    const data = input && typeof input === 'object' ? input : {};
    const checks = [
      ['individual', data.individual === true, 'Režīms paredzēts fiziskai personai.'],
      ['b2cOnly', data.b2cOnly === true, 'Preces vai pakalpojumi jāsniedz tikai fiziskām personām personiskām vajadzībām.'],
      ['turnover', data.annualTurnover !== null && data.annualTurnover !== '' && Number.isFinite(Number(data.annualTurnover)) && Number(data.annualTurnover) >= 0 && Number(data.annualTurnover) <= BEGINNER_MUN.turnoverLimit, 'Taksācijas perioda apgrozījums nedrīkst pārsniegt 12 000 €.'],
      ['vat', data.vatStatus === 'none' || data.vatStatus === 'special_139_2', 'Nedrīkst būt vispārīgā PVN reģistrācija; pieļaujams PVN likuma 139.^2 panta īpašais režīms.'],
      ['noCurrentOrPriorTwoPeriodsActivity', data.noCurrentOrPriorTwoPeriodsActivity === true || data.incomeUnderIin11_12 === true, 'Pieteikšanās dienā un divos iepriekšējos taksācijas periodos nedrīkst būt reģistrēta saimnieciskā darbība, izņemot likuma 7.^2 panta trešajā daļā noteikto gadījumu.'],
      ['noOtherBusiness', data.noOtherBusiness === true || data.incomeUnderIin11_12 === true, 'Vienlaikus nedrīkst veikt citu saimniecisko darbību, izņemot likumā noteikto izņēmumu.'],
      ['noEmployees', data.noEmployees === true, 'Mazās saimnieciskās darbības ietvaros nedrīkst nodarbināt citas personas.'],
      ['allIncomeToSdiAccount', data.allIncomeToSdiAccount === true, 'Visi saimnieciskās darbības ieņēmumi jāieskaita vai jāiemaksā SDI kontā.']
    ];
    const missing = checks.filter(([, passed]) => !passed).map(([key, , message]) => ({ key, message }));
    const effective = isEffective(date);
    return {
      eligible: effective && missing.length === 0,
      effective,
      effectiveFrom: BEGINNER_MUN.effectiveFrom,
      missing,
      status: !effective ? 'not_yet_effective' : missing.length ? 'not_eligible_or_unconfirmed' : 'criteria_confirmed'
    };
  }

  function calculateBeginnerMun(input) {
    const data = input && typeof input === 'object' ? input : {};
    const turnover = Number(data.turnover);
    const turnoverAfterBreach = Number(data.turnoverAfterBreach || 0);
    if (!Number.isFinite(turnover) || turnover < 0 ||
        !Number.isFinite(turnoverAfterBreach) || turnoverAfterBreach < 0 ||
        turnoverAfterBreach > turnover) {
      return { valid: false, error: 'invalid_turnover' };
    }
    const baseTax = Math.round((turnover * BEGINNER_MUN.rate + Number.EPSILON) * 100) / 100;
    const additionalTax = Math.round((turnoverAfterBreach * BEGINNER_MUN.additionalRate + Number.EPSILON) * 100) / 100;
    return {
      valid: true,
      turnover,
      baseRate: BEGINNER_MUN.rate,
      additionalRate: BEGINNER_MUN.additionalRate,
      baseTax,
      additionalTax,
      totalTax: Math.round((baseTax + additionalTax + Number.EPSILON) * 100) / 100
    };
  }

  return Object.freeze({
    taxParameters: TAX_PARAMETERS,
    getTaxParameters,
    beginnerMun: BEGINNER_MUN,
    isEffective,
    evaluateBeginnerMunEligibility,
    calculateBeginnerMun
  });
});
