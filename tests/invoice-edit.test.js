const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function extractFunction(name) {
  const start = html.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'Missing function: ' + name);
  const brace = html.indexOf('{', start);
  let depth = 0, quote = null, escaped = false;
  for (let i = brace; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === String.fromCharCode(92)) escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return html.slice(start, i + 1);
  }
  throw new Error('Unclosed function: ' + name);
}

test('saved invoice editing restores all invoice fields and expense receipt numbers', () => {
  const saved = {
    id: 42, number: 'R-42', date: '2026-10-12', due: '2026-10-30',
    seller: 'Pārdevējs', reg: '123', address: 'Rīga', bank: 'LV00',
    email: 'a@example.com', buyer: 'Pircējs', buyerReg: '456',
    buyerAddress: 'Jelgava', description: 'Traktora remonts',
    qty: 2, price: 75, rate: 21,
    expenses: [{ description: 'Filtrs', amount: '12,50', receiptNumber: 'Č-9' }]
  };
  const fields = {};
  const elements = new Proxy({}, { get: (_, id) => fields[id] ||= { value: '', checked: false, textContent: '', scrollIntoView() {} } });
  const document = { getElementById: id => elements[id] };
  const localStorage = { getItem: () => JSON.stringify([saved]) };
  let expenseRows = [];
  const run = new Function(
    'document', 'localStorage', 'invoiceStorageKey', 'addInvoiceExpenseRow',
    'updateInvoiceTotals', 'uiText',
    'let editingInvoiceId=null; ' + extractFunction('editSavedInvoice') + '; return editSavedInvoice;'
  )(document, localStorage, () => 'invoices', (...args) => expenseRows.push(args), () => {}, value => value);
  run(42);
  assert.equal(fields.invNumber.value, 'R-42');
  assert.equal(fields.invDate.value, '2026-10-12');
  assert.equal(fields.invDue.value, '2026-10-30');
  assert.equal(fields.invBuyer.value, 'Pircējs');
  assert.equal(fields.invDescription.value, 'Traktora remonts');
  assert.equal(fields.invPrice.value, 75);
  assert.equal(fields.invVat.checked, true);
  assert.deepEqual(expenseRows, [['Filtrs', '12,50', 'Č-9']]);
  assert.equal(fields.saveInvoiceButton.textContent, 'Saglabāt izmaiņas');
});

test('saving an edited invoice updates the existing item instead of creating a duplicate', () => {
  const original = { id: 42, number: 'R-42', savedAt: '2026-10-01T10:00:00.000Z', buyer: 'Vecais pircējs' };
  let stored = [original];
  const localStorage = {
    getItem: () => JSON.stringify(stored),
    setItem: (_, value) => { stored = JSON.parse(value); }
  };
  const fields = {
    saveInvoiceButton: { textContent: '' },
    invoicePrint: { innerHTML: '' },
    invNumber: { value: '' }
  };
  const document = { getElementById: id => fields[id] };
  let rendered = 0, message = '';
  const invoice = { number: 'R-42', date: '2026-10-12', buyer: 'Jaunais pircējs', total: 150 };
  const run = new Function(
    'invoiceData', 'saveInvoiceSeller', 'invoiceStorageKey', 'localStorage',
    'document', 'renderInvoices', 'invoicePrintHtml', 'invoiceNumberNext',
    'alert', 'uiText', 'window',
    'let editingInvoiceId=42; ' + extractFunction('saveInvoice') + '; return saveInvoice;'
  )(
    () => invoice, () => {}, () => 'invoices', localStorage, document,
    () => { rendered++; }, value => JSON.stringify(value), () => 'R-43',
    value => { message = value; }, value => value, {}
  );
  run();
  assert.equal(stored.length, 1);
  assert.equal(stored[0].id, 42);
  assert.equal(stored[0].buyer, 'Jaunais pircējs');
  assert.equal(stored[0].savedAt, original.savedAt);
  assert.equal(fields.invNumber.value, 'R-43');
  assert.equal(rendered, 1);
  assert.equal(message, 'Rēķina izmaiņas saglabātas.');
});

test('invoice edit controls are connected to the existing edit and reset functions', () => {
  assert.match(html, /id="saveInvoiceButton" onclick="saveInvoice\(\)"/);
  assert.match(html, /id="invoiceResetButton" onclick="resetInvoiceForm\(\)">Notīrīt formu<\/button>/);
  assert.match(extractFunction('editSavedInvoice'), /invoiceResetButton/);
  assert.match(extractFunction('resetInvoiceForm'), /Atcelt labošanu|Notīrīt formu/);
  assert.ok(html.includes("onclick=\"editSavedInvoice('+Number(x.id)+')\""));
  assert.match(extractFunction('resetInvoiceForm'), /editingInvoiceId=null/);
  assert.match(extractFunction('resetInvoiceForm'), /saveInvoiceButton/);
});
