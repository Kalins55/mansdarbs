(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.MansdarbsStarterMun2027 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const START_DATE = '2027-04-01';
  const TURNOVER_LIMIT = 12000;
  const RATE = 0.10;

  function evaluate(input, today) {
    input = input || {};
    const now = new Date();
    const localDate = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    const date = typeof today === 'string' ? today : localDate;
    if (date < START_DATE) {
      return { status: 'not_yet_available', availableFrom: START_DATE, eligible: false, reasons: ['Režīms būs pieejams no 2027. gada 1. aprīļa.'] };
    }

    const checks = [
      ['activityRegisteredNow', 'Pašlaik ir reģistrēta saimnieciskā darbība.'],
      ['registeredInPriorTwoTaxYears', 'Saimnieciskā darbība bijusi reģistrēta vienā no diviem iepriekšējiem taksācijas gadiem.'],
      ['hasEmployees', 'Mazās saimnieciskās darbības ietvaros tiek nodarbinātas citas personas.']
    ];
    const reasons = [];
    const missing = [];
    for (const [key, reason] of checks) {
      if (input[key] === true) reasons.push(reason);
      else if (input[key] !== false) missing.push(key);
    }
    if (input.hasOtherEconomicActivity === true && input.hasOnlyDeclaredPropertyRental !== true) reasons.push('Vienlaikus tiek veikta cita saimnieciskā darbība; izņēmums ir paziņota sava īpašuma izīrēšana vai iznomāšana.');
    else if (input.hasOtherEconomicActivity === true && input.hasOnlyDeclaredPropertyRental !== true && input.hasOnlyDeclaredPropertyRental !== false) missing.push('hasOnlyDeclaredPropertyRental');
    else if (input.hasOtherEconomicActivity !== true && input.hasOtherEconomicActivity !== false) missing.push('hasOtherEconomicActivity');

    if (input.hasOtherEconomicActivity === true && input.hasOnlyDeclaredPropertyRental !== true) reasons.push('Vienlaikus tiek veikta cita saimnieciskā darbība; izņēmums ir paziņota sava īpašuma izīrēšana vai iznomāšana.');
    else if (input.hasOtherEconomicActivity !== true && input.hasOtherEconomicActivity !== false) missing.push('hasOtherEconomicActivity');
    if (input.usesIncomeAccount === false) reasons.push('Visi ieņēmumi netiek saņemti saimnieciskās darbības ieņēmumu kontā.');
    else if (input.usesIncomeAccount !== true) missing.push('usesIncomeAccount');

    const turnover = Number(input.annualTurnover);
    if (input.annualTurnover === undefined || input.annualTurnover === null || input.annualTurnover === '') missing.push('annualTurnover');
    else if (!Number.isFinite(turnover) || turnover < 0) reasons.push('Apgrozījums nav derīgs.');
    else if (turnover > TURNOVER_LIMIT) reasons.push('Gada apgrozījums pārsniedz 12 000 EUR.');

    if (!Array.isArray(input.customerTypes) || input.customerTypes.length === 0) {
      missing.push('customerTypes');
    } else if (input.customerTypes.some(type => type !== 'private_non_business')) {
      reasons.push('Preces vai pakalpojumi tiek sniegti juridiskām personām vai fiziskām personām saimnieciskās darbības vajadzībām.');
    }

    if (!['none', 'special_139_2', 'ordinary', 'unknown'].includes(input.vatStatus)) {
      missing.push('vatStatus');
    } else if (input.vatStatus === 'ordinary') {
      reasons.push('Persona ir reģistrēta PVN maksātāju reģistrā ārpus īpašās 139.² panta kārtības.');
    } else if (input.vatStatus === 'unknown') {
      missing.push('vatStatus');
    }

    if (reasons.length) return { status: 'not_eligible', eligible: false, reasons, missing };
    if (missing.length) return { status: 'needs_information', eligible: null, reasons: [], missing: Array.from(new Set(missing)) };

    return {
      status: 'eligible',
      eligible: true,
      reasons: [],
      missing: [],
      annualTurnover: turnover,
      estimatedTax: Math.round((turnover * RATE + Number.EPSILON) * 100) / 100,
      rate: RATE,
      socialInsuranceNote: 'Iesācēju MUN 10% ietver tikai IIN. Par šo darbību netiek veiktas VSAOI, un tā pati par sevi neveido sociālās apdrošināšanas periodu.'
    };
  }

  return Object.freeze({ START_DATE, TURNOVER_LIMIT, RATE, evaluate });
});
