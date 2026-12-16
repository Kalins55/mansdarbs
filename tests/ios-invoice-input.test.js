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

test('invoice expense amount keeps the normal iPhone text keyboard', () => {
  const addRow = extractFunction('addInvoiceExpenseRow');
  assert.match(addRow, /data-expense-amount type="text" inputmode="text"/);
  assert.doesNotMatch(addRow, /data-expense-amount[^>]*type="number"/);
});

test('invoice expense amount accepts comma and dot decimal separators', () => {
  const totals = extractFunction('updateInvoiceTotals');
  const data = extractFunction('invoiceData');
  for (const fn of [totals, data]) {
    assert.match(fn, /replace\(',', '\.'\)/);
  }
});
