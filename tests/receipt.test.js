import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseReceiptFields, receiptToExpense, validateReceiptFields, buildExtractSchema,
  normalizeDate, parseMoney, detectReceiptCategory
} from '../js/receipt.js';

const NOW = new Date('2026-12-26T09:00:00.000Z');

// --- parseReceiptFields ----------------------------------------------------

test('flat Document AI shape: all fields parsed', () => {
  const out = parseReceiptFields({
    merchant: 'Shreeji Kirana Store',
    date: '2026-12-20',
    amount: '₹1,250.50',
    tax: '₹60',
    items: [
      { name: 'Milk 1L', amount: '₹60' },
      { name: 'Rice 5kg', amount: 590.5 }
    ]
  });
  assert.deepEqual(out, {
    merchant: 'Shreeji Kirana Store',
    date: '2026-12-20',
    amount: 1250.5,
    tax: 60,
    items: [{ name: 'Milk 1L', amount: 60 }, { name: 'Rice 5kg', amount: 590.5 }]
  });
});

test('tolerant of nested wrapper shapes and value envelopes', () => {
  const out = parseReceiptFields({
    response: {
      document: {
        fields: {
          vendor_name: { value: 'Indian Oil Petrol Pump' },
          invoice_date: { value: '18/12/2026' },
          grand_total: { value: { amount: 2000, currency: 'INR' } },
          gst_amount: { value: '₹100.00' },
          line_items: { value: [{ description: 'Petrol', price: '₹1,900' }] }
        }
      }
    }
  });
  assert.equal(out.merchant, 'Indian Oil Petrol Pump');
  assert.equal(out.date, '2026-12-18');
  assert.equal(out.amount, 2000);
  assert.equal(out.tax, 100);
  assert.deepEqual(out.items, [{ name: 'Petrol', amount: 1900 }]);
});

test('tolerant of entity-list shape [{field, value}]', () => {
  const out = parseReceiptFields({
    data: {
      entities: [
        { field: 'merchant', value: 'Apollo Pharmacy' },
        { field: 'date', value: '2026-12-01' },
        { field: 'total', value: '345.00' },
        { field: 'tax', value: '₹15.50' },
        { field: 'items', value: [{ name: 'Paracetamol', amount: 30 }] }
      ]
    }
  });
  assert.equal(out.merchant, 'Apollo Pharmacy');
  assert.equal(out.amount, 345);
  assert.equal(out.tax, 15.5);
  assert.equal(out.items.length, 1);
});

test('missing amount comes back null and is reported by validate', () => {
  const out = parseReceiptFields({ merchant: 'Corner Cafe', date: '2026-12-22' });
  assert.equal(out.amount, null);
  assert.equal(out.tax, null);
  assert.deepEqual(out.items, []);
  assert.equal(out.merchant, 'Corner Cafe');
  const v = validateReceiptFields(out);
  assert.deepEqual(v, { ok: false, missing: ['amount'] });
  assert.equal(receiptToExpense(out, NOW), null);
});

test('never invents: unknown fields stay null / empty', () => {
  const out = parseReceiptFields({ total: 99 });
  assert.equal(out.merchant, null);
  assert.equal(out.date, null);
  assert.equal(out.amount, 99);
  assert.equal(out.tax, null);
  assert.deepEqual(out.items, []);
  assert.deepEqual(validateReceiptFields(out), { ok: false, missing: ['merchant', 'date'] });
});

test('empty, null and garbage inputs are handled', () => {
  for (const input of [undefined, null, {}, [], '', '   ', 'not json', 42, { data: null }, { fields: [] }]) {
    const out = parseReceiptFields(input);
    assert.deepEqual(out, { merchant: null, date: null, amount: null, tax: null, items: [] }, `input: ${JSON.stringify(input)}`);
  }
});

test('accepts a JSON string as input', () => {
  const out = parseReceiptFields(JSON.stringify({ merchant: 'Metro Bus', amount: '₹45', date: '2026-12-24' }));
  assert.equal(out.merchant, 'Metro Bus');
  assert.equal(out.amount, 45);
  assert.equal(out.date, '2026-12-24');
});

test('odd date formats are normalised', () => {
  const cases = [
    ['2026-12-26', '2026-12-26'],
    ['2026-12-26T10:30:00+05:30', '2026-12-26'],
    ['2026/12/26', '2026-12-26'],
    ['26/12/2026', '2026-12-26'],
    ['26-12-2026', '2026-12-26'],
    ['26.12.2026', '2026-12-26'],
    ['26/12/26', '2026-12-26'],
    ['12/26/2026', '2026-12-26'],
    ['26-Dec-2026', '2026-12-26'],
    ['26 December 2026', '2026-12-26'],
    ['Dec 26, 2026', '2026-12-26'],
    ['20261226', '2026-12-26'],
    ['2026-13-40', null],
    ['', null],
    [null, null],
    ['yesterday', null]
  ];
  for (const [input, expected] of cases) {
    assert.equal(normalizeDate(input), expected, `date: ${input}`);
  }
  // unparseable date text is preserved as-is, not replaced by a made-up date
  const out = parseReceiptFields({ merchant: 'X', amount: 10, date: 'sometime last week' });
  assert.equal(out.date, 'sometime last week');
  assert.deepEqual(validateReceiptFields(out), { ok: false, missing: ['date'] });
});

test('ambiguous dd/mm vs mm/dd resolves day-first by default, mm/dd when forced', () => {
  assert.equal(normalizeDate('05/06/2026'), '2026-06-05'); // day-first
  assert.equal(normalizeDate('05/16/2026'), '2026-05-16'); // only mm/dd valid
  assert.equal(normalizeDate('25/12/2026'), '2026-12-25'); // only dd/mm valid
});

test('huge amounts keep full precision and Indian grouping', () => {
  assert.equal(parseMoney('₹1,23,45,678.90'), 12345678.9);
  assert.equal(parseMoney('Rs. 9,99,999'), 999999);
  assert.equal(parseMoney(1234567890.12), 1234567890.12);
  assert.equal(parseMoney('INR 1,00,00,000'), 10000000);
  const out = parseReceiptFields({ merchant: 'Jewellers', date: '2026-12-01', amount: '₹12,34,56,789.99' });
  assert.equal(out.amount, 123456789.99);
  const draft = receiptToExpense(out, NOW);
  assert.equal(draft.amount, 123456789.99);
});

test('tax: percentage-only values are not treated as money; cgst+sgst summed', () => {
  assert.equal(parseMoney('GST 18%'), null);
  assert.equal(parseMoney('18%'), null);
  assert.equal(parseMoney('₹0'), 0);
  assert.equal(parseMoney('free'), null);

  const pct = parseReceiptFields({ merchant: 'Shop', amount: '₹500', tax: '18%' });
  assert.equal(pct.tax, null);

  const split = parseReceiptFields({ merchant: 'Shop', amount: 500, cgst: '₹45', sgst: '45.00' });
  assert.equal(split.tax, 90);
});

test('items: strings, objects, nested fields and single-line text', () => {
  assert.deepEqual(parseReceiptFields({ items: ['Bread', 'Eggs'] }).items, [
    { name: 'Bread', amount: null },
    { name: 'Eggs', amount: null }
  ]);
  assert.deepEqual(
    parseReceiptFields({ items: [{ fields: { description: 'Tea', amount: { value: '₹120' } } }] }).items,
    [{ name: 'Tea', amount: 120 }]
  );
  assert.deepEqual(
    parseReceiptFields({ items: 'Milk 2L 120.00\nBread 45' }).items,
    [{ name: 'Milk 2L', amount: 120 }, { name: 'Bread', amount: 45 }]
  );
  assert.deepEqual(parseReceiptFields({ items: [{}, null, ''] }).items, []);
});

// --- receiptToExpense ------------------------------------------------------

test('receiptToExpense builds a commitment draft with date-derived due_at', () => {
  const fields = parseReceiptFields({
    merchant: 'Shreeji Kirana Store', date: '20/12/2026', amount: '₹1,250.50',
    items: [{ name: 'Milk', amount: 60 }]
  });
  const draft = receiptToExpense(fields, NOW);
  assert.deepEqual(draft, {
    kind: 'expense',
    title: 'Shreeji Kirana Store',
    amount: 1250.5,
    category: 'groceries',
    due_at: '2026-12-20T00:00:00.000Z'
  });
  assert.deepEqual(Object.keys(draft), ['kind', 'title', 'amount', 'category', 'due_at']);
});

test('receiptToExpense category detection by keyword', () => {
  const cases = [
    [{ merchant: 'Indian Oil Petrol Pump' }, 'fuel'],
    [{ merchant: 'Swiggy' }, 'food'],
    [{ merchant: 'Apollo Pharmacy' }, 'medicine'],
    [{ merchant: 'BESCOM Electricity Bill' }, 'utilities'],
    [{ merchant: 'Ola Cabs' }, 'transport'],
    [{ merchant: 'Gujarat Gas Bill' }, 'bill'],
    [{ merchant: 'કિરાણા સ્ટોર' }, 'groceries'],
    [{ merchant: 'Zzz Trading Co' }, 'other'],
    [{ merchant: 'Zzz Trading Co', items: [{ name: 'Doodh / दूध' }] }, 'groceries']
  ];
  for (const [fields, expected] of cases) {
    assert.equal(detectReceiptCategory(fields), expected, `merchant: ${fields.merchant}`);
  }
  const draft = receiptToExpense({ merchant: 'Indian Oil', amount: 2000 }, NOW);
  assert.equal(draft.category, 'fuel');
});

test('receiptToExpense falls back to item name then "Receipt", and to now for a missing date', () => {
  const a = receiptToExpense({ amount: 300, items: [{ name: 'Notebook', amount: 300 }] }, NOW);
  assert.equal(a.title, 'Notebook');
  assert.equal(a.category, 'other');
  assert.equal(a.due_at, NOW.toISOString());

  const b = receiptToExpense({ amount: 50 }, NOW);
  assert.equal(b.title, 'Receipt');
  assert.equal(b.due_at, NOW.toISOString());

  assert.equal(receiptToExpense(null, NOW), null);
  assert.equal(receiptToExpense({ merchant: 'X' }, NOW), null);
  assert.equal(receiptToExpense({ merchant: 'X', amount: 'free' }, NOW), null);
  // an unparseable date string falls back to now rather than a guessed date
  const c = receiptToExpense({ merchant: 'X', amount: 10, date: 'sometime' }, NOW);
  assert.equal(c.due_at, NOW.toISOString());
});

// --- validateReceiptFields -------------------------------------------------

test('validateReceiptFields: ok, missing lists, zero/negative amounts, non-objects', () => {
  assert.deepEqual(validateReceiptFields({ merchant: 'A', date: '2026-12-01', amount: 100 }), { ok: true, missing: [] });
  assert.deepEqual(validateReceiptFields({}), { ok: false, missing: ['merchant', 'date', 'amount'] });
  assert.deepEqual(validateReceiptFields(null), { ok: false, missing: ['merchant', 'date', 'amount'] });
  assert.deepEqual(validateReceiptFields({ merchant: '  ', date: 'bad', amount: 0 }),
    { ok: false, missing: ['merchant', 'date', 'amount'] });
  assert.deepEqual(validateReceiptFields({ merchant: 'A', date: '26/12/2026', amount: -5 }),
    { ok: false, missing: ['amount'] });
  assert.deepEqual(validateReceiptFields({ merchant: 'A', date: '2026-12-26', amount: '₹1,23,456.78' }),
    { ok: true, missing: [] });
  // tax and items are optional
  assert.equal(validateReceiptFields({ merchant: 'A', date: '2026-12-26', amount: 1 }).ok, true);
});

// --- buildExtractSchema ----------------------------------------------------

test('buildExtractSchema describes the five receipt fields and returns a fresh object', () => {
  const s1 = buildExtractSchema();
  const s2 = buildExtractSchema();
  assert.notEqual(s1, s2);
  assert.equal(s1.type, 'object');
  assert.deepEqual(Object.keys(s1.properties).sort(), ['amount', 'date', 'items', 'merchant', 'tax']);
  assert.deepEqual([...s1.required].sort(), ['amount', 'date', 'items', 'merchant', 'tax']);
  assert.equal(s1.properties.items.type, 'array');
  assert.equal(s1.properties.items.items.type, 'object');
  assert.deepEqual(s1.properties.items.items.required, ['name']);
  assert.equal(s1.additionalProperties, false);
  // mutating one copy does not affect the next call
  s1.properties.merchant.type = 'string';
  s1.required.push('extra');
  assert.deepEqual(s2.properties.merchant.type, ['string', 'null']);
  assert.equal(s2.required.includes('extra'), false);
});

test('end-to-end: Document AI response → validated fields → expense draft', () => {
  const docAi = {
    document: {
      fields: [
        { field_name: 'merchant_name', value: 'Reliance Fresh Supermarket' },
        { field_name: 'bill_date', value: '23-Dec-2026' },
        { field_name: 'grand_total', value: '₹2,340.00' },
        { field_name: 'gst', value: '₹105.30' },
        { field_name: 'line_items', value: [{ item_name: 'Vegetables', amount: '₹300' }, { item_name: 'Atta 10kg', amount: '₹450' }] }
      ]
    }
  };
  const fields = parseReceiptFields(docAi);
  assert.equal(validateReceiptFields(fields).ok, true);
  assert.deepEqual(fields.items, [{ name: 'Vegetables', amount: 300 }, { name: 'Atta 10kg', amount: 450 }]);
  const draft = receiptToExpense(fields, NOW);
  assert.deepEqual(draft, {
    kind: 'expense',
    title: 'Reliance Fresh Supermarket',
    amount: 2340,
    category: 'groceries',
    due_at: '2026-12-23T00:00:00.000Z'
  });
});

test('cyclic / deeply nested objects do not hang or throw', () => {
  const cyc = { merchant: 'Shop', amount: 10 };
  cyc.self = cyc;
  cyc.deep = { a: { b: { c: { d: { e: { f: { g: 1 } } } } } } };
  const out = parseReceiptFields(cyc);
  assert.equal(out.merchant, 'Shop');
  assert.equal(out.amount, 10);
  assert.equal(out.date, null);
});
