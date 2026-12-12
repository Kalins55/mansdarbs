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

test('editing a saved invoice updates its existing record instead of adding a duplicate', () => {
  const save = extractFunction('saveInvoice');
  assert.match(save, /i\.number===x\.number&&i\.id!==editingInvoiceId/);
  assert.match(save, /list\.findIndex\(i=>i\.id===editingInvoiceId\)/);
  assert.match(save, /list\[index\]=\{\.\.\.list\[index\],\.\.\.x,id:editingInvoiceId/);
  assert.match(save, /list\.push\(\{\.\.\.x,id:Date\.now\(\)/);
});

test('edit action restores invoice fields and expense receipt numbers', () => {
  const edit = extractFunction('editInvoice');
  for (const field of ['invNumber','invDate','invDue','invSeller','invBuyer','invDescription','invPrice','invVatRate']) {
    assert.ok(edit.includes(field), 'Missing restored field: ' + field);
  }
  assert.match(edit, /\(x\.expenses\|\|\[\]\)\.forEach/);
  assert.match(edit, /e\.receiptNumber\|\|''/);
  assert.match(edit, /editingInvoiceId=id/);
});

test('saved invoice list exposes an edit action and cancellation resets edit state', () => {
  const render = extractFunction('renderInvoices');
  const reset = extractFunction('resetInvoiceForm');
  assert.match(render, /editInvoice\('/);
  assert.match(reset, /editingInvoiceId=null/);
  assert.match(reset, /invoiceCancelEdit'\)\.hidden=true/);
  assert.match(reset, /invoiceSaveButton'\)\.textContent=uiText\('Saglabāt rēķinu'/);
});
