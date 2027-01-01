const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  let failures = [];
  for (const viewport of [
    { name: 'desktop', width: 1365, height: 900 },
    { name: 'mobile', width: 390, height: 844 }
  ]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    try {
      const response = await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle', timeout: 30000 });
      if (!response || !response.ok()) throw new Error('Page did not load successfully');
      const required = await page.evaluate(() => ({
        showGuide: typeof window.showGuide,
        showView: typeof window.showView,
        saveInvoice: typeof window.saveInvoice
      }));
      for (const [name, type] of Object.entries(required)) {
        if (type !== 'function') throw new Error(name + ' is not available on window');
      }

      const tax2027 = await page.evaluate(() => {
        const rules = window.MansdarbsTaxRules;
        const eligible = rules && rules.evaluateBeginnerMunEligibility({
          individual: true, b2cOnly: true, annualTurnover: 12000, vatStatus: 'none',
          noCurrentOrPriorTwoPeriodsActivity: true, noOtherBusiness: true,
          noEmployees: true, allIncomeToSdiAccount: true
        }, '2027-04-01');
        const tax = rules && rules.calculateBeginnerMun({ turnover: 10000 });
        return {
          rulesLoaded: !!rules,
          checkerMounted: !!document.querySelector('#beginnerMun2027'),
          eligible: !!(eligible && eligible.eligible),
          tax: tax && tax.totalTax,
          minimum: rules && rules.getTaxParameters(2027).selfEmployedVsaoiMinimum
        };
      });
      if (!tax2027.rulesLoaded || !tax2027.checkerMounted || !tax2027.eligible ||
          tax2027.tax !== 1000 || tax2027.minimum !== 820) {
        throw new Error('2027 tax rules/checker did not load correctly: ' + JSON.stringify(tax2027));
      }

      await page.locator('.brand').click();
      const guideButton = page.getByRole('button', { name: 'Parādīt pirmos soļus' });
      await guideButton.waitFor({ state: 'visible' });
      await guideButton.click();
      if (!(await page.locator('#guide').evaluate(el => el.classList.contains('open')))) {
        throw new Error('Guide button did not open the first-steps guide');
      }

      await page.locator('.brand').click(); // return home after checking the guide
      await page.getByRole('button', { name: 'Atvērt manu uzskaiti' }).click();
      if (!(await page.locator('#recordsView').evaluate(el => el.classList.contains('active')))) {
        throw new Error('Records button did not open the records view');
      }

      await page.locator('#invoiceAccordion > summary').click();
      await page.locator('#invNumber').fill('CI-' + viewport.name.toUpperCase() + '-TEST');
      await page.locator('#invDate').fill('2026-12-20');
      await page.locator('#invSeller').fill('Mansdarbs pārbaude');
      await page.locator('#invBuyer').fill('Pārbaudes klients');
      await page.locator('#invDescription').fill('Pakalpojuma pārbaude');
      await page.locator('#invPrice').fill('10');
      await page.locator('#saveInvoiceButton').click();
      const saved = await page.locator('#savedInvoices').innerText();
      if (!saved.includes('CI-' + viewport.name.toUpperCase() + '-TEST')) {
        throw new Error('Invoice was not saved and rendered in the saved-invoices list');
      }

      if (pageErrors.length) throw new Error('Uncaught browser errors: ' + pageErrors.join(' | '));
      console.log('PASS ' + viewport.name + ': guide, records navigation, invoice save; no uncaught JS errors');
    } catch (error) {
      failures.push(viewport.name + ': ' + (error.stack || error.message));
      console.error('FAIL ' + viewport.name, error);
    } finally {
      await page.close();
    }
  }
  await browser.close();
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exit(1);
  }
})().catch(error => { console.error(error); process.exit(1); });
