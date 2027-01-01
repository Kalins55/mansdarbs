(function () {
  'use strict';
  function mount() {
    if (!window.MansdarbsTaxRules || document.getElementById('beginnerMun2027')) return;
    const anchor = document.getElementById('regimeResult');
    if (!anchor) return;
    const en = document.documentElement.lang === 'en';
    const t = en ? {
      title: 'Beginner micro-enterprise tax (from 1 April 2027)',
      intro: 'A separate 10% turnover-based regime for qualifying individuals starting small activity. Answer every question; an unconfirmed answer is not treated as eligibility.',
      turnover: 'Expected/current annual turnover (€)',
      b2c: 'Do you sell goods or provide services only to individuals for their personal needs?',
      yes: 'Yes', no: 'No',
      vat: 'VAT registration status',
      vatNone: 'Not VAT-registered',
      vatSpecial: 'Special VAT registration under section 139.2',
      vatGeneral: 'Generally VAT-registered',
      history: 'No registered economic activity on application date and in the two previous tax periods?',
      exception: 'I calculate income under section 11(12) of the Personal Income Tax Law (statutory exception)',
      other: 'Do you carry out any other economic activity at the same time?',
      staff: 'Do you employ anyone for this small activity?',
      account: 'Will all business income be received or deposited into the SDI income account?',
      check: 'Check eligibility',
      amount: 'Estimated beginner MUN (10%)',
      unavailable: 'The regime is not in force yet. It starts on 1 April 2027.',
      eligible: 'All answers indicate that the statutory criteria may be met. This is a preliminary self-check, not VID registration or approval.',
      notEligible: 'The selected answers do not establish eligibility. Review the reasons below; do not choose this regime based on this estimate.',
      rateNote: 'If statutory criteria are breached during the year, an additional 15% rate applies to turnover from the date of breach (in addition to the 10% rate). Confirm the treatment with VID.',
      source: 'Legal basis: Micro-enterprise Tax Law, section 7².',
      missing: 'Items to review:',
      turnoverError: 'Enter a valid turnover amount.'
    } : {
      title: 'Iesācēju mikrouzņēmumu nodoklis (no 2027. gada 1. aprīļa)',
      intro: 'Atsevišķs 10% režīms fiziskām personām, kas sāk nelielu saimniecisko darbību un atbilst likuma kritērijiem. Atbildi uz visiem jautājumiem; neapstiprināta atbilde netiek uzskatīta par atbilstību.',
      turnover: 'Plānotais / pašreizējais gada apgrozījums (€)',
      b2c: 'Vai preces vai pakalpojumus sniegsi tikai fiziskām personām personiskām vajadzībām?',
      yes: 'Jā', no: 'Nē',
      vat: 'PVN reģistrācijas statuss',
      vatNone: 'Neesmu PVN maksātājs',
      vatSpecial: 'Īpašā PVN reģistrācija saskaņā ar 139.² pantu',
      vatGeneral: 'Esmu vispārīgi reģistrēts PVN maksātājs',
      history: 'Pieteikšanās dienā un divos iepriekšējos taksācijas periodos nav reģistrēta saimnieciskā darbība?',
      exception: 'Ienākumus nosaku saskaņā ar IIN likuma 11. panta divpadsmito daļu (likumā paredzētais izņēmums)',
      other: 'Vai vienlaikus veic citu saimniecisko darbību?',
      staff: 'Vai šīs mazās saimnieciskās darbības ietvaros nodarbināsi citas personas?',
      account: 'Vai visi saimnieciskās darbības ieņēmumi tiks saņemti vai iemaksāti SDI kontā?',
      check: 'Pārbaudīt atbilstību',
      amount: 'Aptuvenais iesācēju MUN (10%)',
      unavailable: 'Režīms vēl nav spēkā. Tas sāk darboties 2027. gada 1. aprīlī.',
      eligible: 'Pēc tavām atbildēm likuma kritēriji varētu būt izpildīti. Šī ir sākotnēja pašpārbaude, nevis VID reģistrācija vai apstiprinājums.',
      notEligible: 'Atbildes neapstiprina atbilstību. Pārskati zemāk norādītos iemeslus; neizvēlies režīmu, balstoties tikai uz šo aprēķinu.',
      rateNote: 'Ja gada laikā tiek pārkāpti likuma kritēriji, no pārkāpuma dienas attiecīgajam apgrozījumam papildus 10% likmei piemēro vēl 15%. Pārbaudi piemērošanu VID.',
      source: 'Juridiskais pamats: Mikrouzņēmumu nodokļa likuma 7.² pants.',
      missing: 'Jāpārbauda:',
      turnoverError: 'Ievadi derīgu apgrozījuma summu.'
    };
    const field = (id, label, options) => '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + options + '</select></div>';
    const yesNo = (id, label) => field(id, label, '<option value="">—</option><option value="yes">' + t.yes + '</option><option value="no">' + t.no + '</option>');
    const html = '<section class="tool" id="beginnerMun2027"><div class="eyebrow">2027</div><h2>' + t.title + '</h2><p class="muted">' + t.intro + '</p><div class="formgrid">' +
      '<div class="field"><label for="bmTurnover">' + t.turnover + '</label><input id="bmTurnover" type="number" min="0" max="12000" step="0.01" inputmode="decimal" placeholder="12000"></div>' +
      yesNo('bmB2c', t.b2c) +
      field('bmVat', t.vat, '<option value="">—</option><option value="none">' + t.vatNone + '</option><option value="special_139_2">' + t.vatSpecial + '</option><option value="general">' + t.vatGeneral + '</option>') +
      yesNo('bmHistory', t.history) +
      '<div class="field full"><label><input id="bmException" type="checkbox" style="width:auto;margin-right:8px">' + t.exception + '</label></div>' +
      yesNo('bmOther', t.other) + yesNo('bmStaff', t.staff) + yesNo('bmAccount', t.account) +
      '</div><div class="actions" style="justify-content:flex-start"><button type="button" class="btn primary" id="bmCheck">' + t.check + '</button></div><div id="bmResult" class="empty" aria-live="polite">' + t.unavailable + '</div><p class="privacy">' + t.rateNote + ' ' + t.source + '</p></section>';
    anchor.insertAdjacentHTML('afterend', html);
    document.getElementById('bmCheck').addEventListener('click', function () {
      const turnoverRaw = document.getElementById('bmTurnover').value.trim();
      const turnover = Number(turnoverRaw);
      const output = document.getElementById('bmResult');
      if (turnoverRaw === '' || !Number.isFinite(turnover) || turnover < 0) {
        output.className = 'empty';
        output.textContent = t.turnoverError;
        return;
      }
      const result = window.MansdarbsTaxRules.evaluateBeginnerMunEligibility({
        individual: true,
        annualTurnover: turnover,
        b2cOnly: document.getElementById('bmB2c').value === 'yes',
        vatStatus: document.getElementById('bmVat').value,
        noCurrentOrPriorTwoPeriodsActivity: document.getElementById('bmHistory').value === 'yes',
        incomeUnderIin11_12: document.getElementById('bmException').checked,
        noOtherBusiness: document.getElementById('bmOther').value === 'no',
        noEmployees: document.getElementById('bmStaff').value === 'no',
        allIncomeToSdiAccount: document.getElementById('bmAccount').value === 'yes'
      }, (function(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})());
      if (!result.effective) {
        output.className = 'empty';
        output.textContent = t.unavailable;
        return;
      }
      if (!result.eligible) {
        output.className = 'empty';
        output.innerHTML = '<strong>' + t.notEligible + '</strong><p>' + t.missing + '</p><ul>' + result.missing.map(item => '<li>' + item.message + '</li>').join('') + '</ul>';
        return;
      }
      const tax = window.MansdarbsTaxRules.calculateBeginnerMun({ turnover: turnover });
      output.className = 'empty';
      output.innerHTML = '<strong>' + t.eligible + '</strong><div class="record"><span>' + t.amount + '</span><strong class="amount">' + tax.totalTax.toFixed(2).replace('.', ',') + ' €</strong></div>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
