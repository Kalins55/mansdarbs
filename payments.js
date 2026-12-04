/* Mansdarbs — bezskaidras naudas maksājumu moduļa sākuma versija.
   Šis modulis nereģistrē karšu datus un neveic maksājumus. Reāla PSP/termināļa
   pieslēgšana tiek aktivizēta tikai pēc komersanta konta, API un webhook drošības
   konfigurācijas Cloudflare vidē. */
(function () {
  'use strict';
  const KEY = 'mansdarbs_payment_pilot_interest_v1';

  function render() {
    const recordsView = document.getElementById('recordsView');
    if (!recordsView || document.getElementById('paymentsAccordion')) return;

    const en = document.documentElement.lang === 'en';
    const details = document.createElement('details');
    details.className = 'accounting-accordion';
    details.id = 'paymentsAccordion';
    details.innerHTML = en ? `
      <summary>4. Accept card and contactless payments</summary>
      <div class="accounting-accordion-content">
        <section class="tool" style="margin-top:14px">
          <div class="eyebrow">Mansdarbs · payments</div>
          <h2>Accept payments for your work</h2>
          <p class="muted">A future Mansdarbs feature for street musicians, artists and self-employed service providers. A passer-by will be able to tap a bank card or phone on a portable reader and support your work.</p>
          <div class="card" style="box-shadow:none;margin-top:16px">
            <div class="icon">🎸</div>
            <h3>Contactless tips</h3>
            <p>Suggested amounts: €1, €2 or €5, with an option for a different amount where the payment provider supports it.</p>
            <div class="cards" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
              <div class="empty" style="text-align:center;font-weight:850">€1</div>
              <div class="empty" style="text-align:center;font-weight:850">€2</div>
              <div class="empty" style="text-align:center;font-weight:850">€5</div>
            </div>
          </div>
          <div class="callout">
            <strong>Payment provider connection is not active yet</strong>
            <p>Mansdarbs will not collect or store bank card details. A licensed payment provider will process the payment and transfer the funds to the musician's own merchant account. Only confirmed payments and provider fees will be imported into the accounting records.</p>
          </div>
          <div class="formgrid">
            <div class="field full">
              <label for="mdPaymentRole">I would use this feature as</label>
              <select id="mdPaymentRole">
                <option value="musician">Street musician / performer</option>
                <option value="artist">Artist / creator</option>
                <option value="service">Self-employed service provider</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="field full">
              <label for="mdPaymentDevice">Preferred payment method</label>
              <select id="mdPaymentDevice">
                <option value="reader">Portable card reader</option>
                <option value="phone">Tap to Pay on phone</option>
                <option value="both">Both options</option>
              </select>
            </div>
          </div>
          <div class="actions" style="justify-content:flex-start">
            <button type="button" class="btn primary" id="mdPaymentInterest">Save interest on this device</button>
          </div>
          <p class="privacy" id="mdPaymentStatus" aria-live="polite">This only saves your interest in this browser. It does not send personal data or create a payment account.</p>
        </section>
      </div>` : `
      <summary>4. Maksājumu pieņemšana ar karti</summary>
      <div class="accounting-accordion-content">
        <section class="tool" style="margin-top:14px">
          <div class="eyebrow">Mansdarbs · maksājumi</div>
          <h2>Saņem samaksu par savu darbu</h2>
          <p class="muted">Plānota Mansdarbs funkcija ielu muzikantiem, māksliniekiem un pašnodarbinātajiem. Garāmgājējs varēs pielikt bankas karti vai telefonu pie pārnēsājama karšu lasītāja un atbalstīt tavu darbu.</p>
          <div class="card" style="box-shadow:none;margin-top:16px">
            <div class="icon">🎸</div>
            <h3>Bezkontakta dzeramnauda</h3>
            <p>Ieteicamās summas: 1 €, 2 € vai 5 €, kā arī cita summa, ja to atbalsta maksājumu pakalpojumu sniedzējs.</p>
            <div class="cards" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
              <div class="empty" style="text-align:center;font-weight:850">1 €</div>
              <div class="empty" style="text-align:center;font-weight:850">2 €</div>
              <div class="empty" style="text-align:center;font-weight:850">5 €</div>
            </div>
          </div>
          <div class="callout">
            <strong>Maksājumu pakalpojuma pieslēgums vēl nav aktivizēts</strong>
            <p>Mansdarbs neievāks un neglabās bankas karšu datus. Maksājumu apstrādās licencēts pakalpojumu sniedzējs, un nauda nonāks paša muzikanta tirgotāja kontā. Uzskaitē tiks importēti tikai apstiprināti maksājumi, pakalpojuma komisijas un izmaksas.</p>
          </div>
          <div class="formgrid">
            <div class="field full">
              <label for="mdPaymentRole">Kā tu izmantotu šo funkciju?</label>
              <select id="mdPaymentRole">
                <option value="musician">Ielu muzikants / izpildītājs</option>
                <option value="artist">Mākslinieks / satura veidotājs</option>
                <option value="service">Pašnodarbināts pakalpojumu sniedzējs</option>
                <option value="other">Cits</option>
              </select>
            </div>
            <div class="field full">
              <label for="mdPaymentDevice">Vēlamais maksājumu veids</label>
              <select id="mdPaymentDevice">
                <option value="reader">Pārnēsājams karšu lasītājs</option>
                <option value="phone">Maksājums tieši ar telefonu (Tap to Pay)</option>
                <option value="both">Abi varianti</option>
              </select>
            </div>
          </div>
          <div class="actions" style="justify-content:flex-start">
            <button type="button" class="btn primary" id="mdPaymentInterest">Saglabāt interesi šajā ierīcē</button>
          </div>
          <p class="privacy" id="mdPaymentStatus" aria-live="polite">Šī izvēle tiek saglabāta tikai tavā pārlūkā. Personas dati netiek nosūtīti un maksājumu konts netiek izveidots.</p>
        </section>
      </div>`;
    const invoicePrint = document.getElementById('invoicePrint');
    if (invoicePrint && invoicePrint.parentNode === recordsView) recordsView.insertBefore(details, invoicePrint);
    else recordsView.appendChild(details);

    const role = details.querySelector('#mdPaymentRole');
    const device = details.querySelector('#mdPaymentDevice');
    const button = details.querySelector('#mdPaymentInterest');
    const status = details.querySelector('#mdPaymentStatus');
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && role && device) { role.value = saved.role || 'musician'; device.value = saved.device || 'reader'; }
      if (saved && status) status.textContent = en ? 'Your interest is saved in this browser.' : 'Tava interese jau ir saglabāta šajā pārlūkā.';
    } catch (_) {}

    button.addEventListener('click', function () {
      try {
        localStorage.setItem(KEY, JSON.stringify({
          role: role.value,
          device: device.value,
          savedAt: new Date().toISOString()
        }));
        status.textContent = en
          ? 'Saved on this device. No personal data was sent and no payment account was created.'
          : 'Saglabāts šajā ierīcē. Personas dati nav nosūtīti un maksājumu konts nav izveidots.';
      } catch (_) {
        status.textContent = en
          ? 'Could not save this preference in the browser.'
          : 'Neizdevās saglabāt izvēli šajā pārlūkā.';
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
  const languageObserver = new MutationObserver(function () {
    const old = document.getElementById('paymentsAccordion');
    if (old) old.remove();
    render();
  });
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
