const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const industry = fs.readFileSync(path.join(root, 'industry-modules.js'), 'utf8');

function extractFunction(name) {
  const start = html.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('Missing function: ' + name);
  const brace = html.indexOf('{', start);
  let depth = 0, quote = null, escaped = false;
  for (let i = brace; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch.charCodeAt(0) === 92) escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return html.slice(start, i + 1);
    }
  }
  throw new Error('Unclosed function: ' + name);
}

function runSuggestion(profile, initialValue = '', previousSuggestion = '') {
  const field = { value: initialValue, dataset: { profileSuggestion: previousSuggestion } };
  const document = { getElementById: id => id === 'invDescription' ? field : null };
  const localStorage = {
    getItem: key => key === 'mansdarbs_industry_profile_v1' ? JSON.stringify(profile || {}) : null
  };
  const source = extractFunction('applyInvoiceProfileSuggestion');
  new Function('document', 'localStorage', source + '\nreturn applyInvoiceProfileSuggestion;')(document, localStorage)();
  return field;
}

test('invoice VAT is calculated in euros and rounded to cents consistently', () => {
  const source = extractFunction('invoiceVatAmount');
  const vat = new Function(source + '\\nreturn invoiceVatAmount;')();
  assert.equal(vat(100, 21), 21);
  assert.equal(vat(19.99, 21), 4.20);
  assert.equal(vat(100, 12), 12);
  assert.equal(vat(99.95, 5), 5.00);
  assert.equal(vat(100, 0), 0);
});

test('every configured industry occupation has a useful invoice suggestion', () => {
  const jobArrays = [...industry.matchAll(/jobs:\[([^\]]*)\]/g)];
  const jobs = jobArrays.flatMap(match => [...match[1].matchAll(/'([^']+)'/g)].map(item => item[1]));
  assert.ok(jobs.length > 0);
  for (const job of jobs) {
    const field = runSuggestion({ job });
    if (job === 'Cita darbība / vēl nav sarakstā') assert.equal(field.value, '');
    else assert.ok(field.value.trim(), 'Missing invoice suggestion for ' + job);
  }
});

test('common professions get a matching Latvian invoice description', () => {
  assert.equal(runSuggestion({ job: 'Traktoru remonts' }).value, 'Traktora remonta pakalpojums');
  assert.equal(runSuggestion({ job: 'Mēbeļu pārvadāšana' }).value, 'Mēbeļu pārvadāšanas pakalpojums');
  assert.equal(runSuggestion({ job: 'Programmētājs' }).value, 'Programmēšanas pakalpojums');
  assert.equal(runSuggestion({ job: 'Augkopība' }).value, 'Augu produkcijas realizācija');
  assert.equal(runSuggestion({ job: 'Finanšu konsultācijas' }).value, 'Finanšu konsultāciju pakalpojums');
});

test('changing the profile replaces the old automatic suggestion', () => {
  const field = runSuggestion(
    { job: 'Augkopība' },
    'Mēbeļu pārvadāšanas pakalpojums',
    'Mēbeļu pārvadāšanas pakalpojums'
  );
  assert.equal(field.value, 'Augu produkcijas realizācija');
});

test('a manually edited invoice description is never overwritten', () => {
  const field = runSuggestion(
    { job: 'Augkopība' },
    'Individuāli norādīts pakalpojums',
    'Traktora remonta pakalpojums'
  );
  assert.equal(field.value, 'Individuāli norādīts pakalpojums');
});

test('clearing the description allows the current profile suggestion to be applied again', () => {
  const field = runSuggestion(
    { job: 'Traktoru remonts' },
    '',
    'Traktora remonta pakalpojums'
  );
  assert.equal(field.value, 'Traktora remonta pakalpojums');
});

test('an unclassified activity does not insert a misleading invoice description', () => {
  assert.equal(runSuggestion({ job: 'Cita darbība / vēl nav sarakstā' }).value, '');
});
