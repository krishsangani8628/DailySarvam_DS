import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExport, expensesToCsv, downloadText, validateExport, csvField,
  EXPORT_SCHEMA, TABLES, CSV_COLUMNS
} from '../js/export.js';

const NOW = new Date('2026-12-26T09:00:00.000Z');
const META = { workspace: { id: 'ws-1', name: 'ઘર', kind: 'family' }, now: NOW };

test('buildExport: envelope shape, schema, exported_at, workspace', () => {
  const json = buildExport({ commitments: [{ id: 'c1', kind: 'expense', title: 'દૂધ', amount: 60 }] }, META);
  assert.equal(typeof json, 'string');
  const obj = JSON.parse(json);
  assert.equal(obj.schema, 'ds.export.v1');
  assert.equal(obj.schema, EXPORT_SCHEMA);
  assert.equal(obj.exported_at, '2026-12-26T09:00:00.000Z');
  assert.deepEqual(obj.workspace, { id: 'ws-1', name: 'ઘર', kind: 'family' });
  assert.equal(obj.data.commitments.length, 1);
  assert.equal(obj.data.commitments[0].title, 'દૂધ');
});

test('buildExport: every workspace table is present, empty data still yields a valid envelope', () => {
  const obj = JSON.parse(buildExport({}, META));
  for (const t of TABLES) assert.deepEqual(obj.data[t], []);
  assert.equal(validateExport(JSON.stringify(obj)), true);
  // no data argument at all, and no meta at all, must not throw
  const bare = JSON.parse(buildExport());
  assert.equal(bare.schema, EXPORT_SCHEMA);
  assert.equal(bare.workspace, null);
  assert.ok(!Number.isNaN(new Date(bare.exported_at).getTime()));
  assert.equal(validateExport(JSON.stringify(bare)), true);
});

test('buildExport: bare array is treated as the commitments table', () => {
  const obj = JSON.parse(buildExport([{ id: 'c1', kind: 'task', title: 'દવા લેવી' }], META));
  assert.equal(obj.data.commitments.length, 1);
  assert.deepEqual(obj.data.vendors, []);
});

test('buildExport: unknown extra tables are preserved', () => {
  const obj = JSON.parse(buildExport({ commitments: [], custom_table: [{ id: 'x' }] }, META));
  assert.equal(obj.data.custom_table.length, 1);
});

test('expensesToCsv: header, BOM, CRLF, only kind==="expense"', () => {
  const csv = expensesToCsv([
    { kind: 'expense', title: 'દૂધ', category: 'groceries', amount: 60, due_at: '2026-12-26T09:00:00.000Z' },
    { kind: 'payment', title: 'રમેશને 500', category: null, amount: 500, due_at: '2026-12-26T09:00:00.000Z' },
    { kind: 'task', title: 'બિલ ભરવું', category: null, amount: null, due_at: '2026-12-27T09:00:00.000Z' }
  ]);
  assert.equal(csv.charCodeAt(0), 0xfeff);
  const lines = csv.slice(1).split('\r\n');
  assert.equal(lines[0], 'date,title,category,amount');
  assert.equal(CSV_COLUMNS.join(','), lines[0]);
  assert.equal(lines[1], '2026-12-26,દૂધ,groceries,60');
  assert.equal(lines[2], '');
  assert.equal(csv.slice(1).trimEnd().split('\r\n').length, 2); // header + 1 expense only
});

test('expensesToCsv: empty list → header only, still BOM-prefixed', () => {
  const csv = expensesToCsv([]);
  assert.equal(csv, '\uFEFFdate,title,category,amount\r\n');
  assert.equal(expensesToCsv(null), '\uFEFFdate,title,category,amount\r\n');
});

test('expensesToCsv: quotes and commas in titles are RFC-4180 escaped', () => {
  const csv = expensesToCsv([
    { kind: 'expense', title: 'ચા, કોફી અને નાસ્તો', category: 'food', amount: 120, due_at: '2026-12-26T09:00:00.000Z' },
    { kind: 'expense', title: 'કહેવાયું "દૂધ" લાવવું', category: 'groceries', amount: 60, due_at: '2026-12-26T09:00:00.000Z' },
    { kind: 'expense', title: 'line1\nline2', category: 'other', amount: 10, due_at: '2026-12-26T09:00:00.000Z' }
  ]);
  assert.ok(csv.includes('"ચા, કોફી અને નાસ્તો"'));
  assert.ok(csv.includes('"કહેવાયું ""દૂધ"" લાવવું"'));
  assert.ok(csv.includes('"line1\nline2"'));
  // the quoted comma must not split the row
  assert.equal(csv.split('\r\n')[1], '2026-12-26,"ચા, કોફી અને નાસ્તો",food,120');
});

test('csvField: quoting rules', () => {
  assert.equal(csvField('plain'), 'plain');
  assert.equal(csvField('a,b'), '"a,b"');
  assert.equal(csvField('a"b'), '"a""b"');
  assert.equal(csvField(null), '');
  assert.equal(csvField(undefined), '');
  assert.equal(csvField(60), '60');
});

test('expensesToCsv: missing category/amount become empty fields', () => {
  const csv = expensesToCsv([
    { kind: 'expense', title: 'કંઈક', amount: null, due_at: '2026-12-26T09:00:00.000Z' },
    { kind: 'expense', title: 'બીજું', category: 'other', amount: 0, due_at: '2026-12-26T09:00:00.000Z' }
  ]);
  const rows = csv.slice(1).trimEnd().split('\r\n');
  assert.equal(rows[1], '2026-12-26,કંઈક,,');
  assert.equal(rows[2], '2026-12-26,બીજું,other,0');
});

test('downloadText: no-op and false when document is undefined', () => {
  assert.equal(typeof document, 'undefined');
  assert.equal(downloadText('backup.json', '{}'), false);
  assert.equal(downloadText('expenses.csv', '\uFEFFdate,title,category,amount\r\n'), false);
  assert.equal(downloadText(), false);
});

test('validateExport: accepts a good envelope', () => {
  const json = buildExport({ commitments: [{ id: 'c1', kind: 'expense', title: 'દૂધ', amount: 60 }] }, META);
  assert.equal(validateExport(json), true);
  assert.equal(validateExport(JSON.parse(json)), true);
});

test('validateExport: rejects malformed / wrong-schema / bad-timestamp / non-array tables', () => {
  assert.equal(validateExport(''), false);
  assert.equal(validateExport('not json'), false);
  assert.equal(validateExport('null'), false);
  assert.equal(validateExport('[]'), false);
  assert.equal(validateExport(null), false);
  assert.equal(validateExport(undefined), false);
  assert.equal(validateExport(JSON.stringify({ schema: 'ds.export.v2', exported_at: NOW.toISOString(), workspace: null, data: {} })), false);
  assert.equal(validateExport(JSON.stringify({ schema: EXPORT_SCHEMA, exported_at: 'yesterday', workspace: null, data: {} })), false);
  assert.equal(validateExport(JSON.stringify({ schema: EXPORT_SCHEMA, exported_at: NOW.toISOString(), workspace: null, data: { commitments: 'oops' } })), false);
  assert.equal(validateExport(JSON.stringify({ schema: EXPORT_SCHEMA, exported_at: NOW.toISOString(), data: {} })), false);
  assert.equal(validateExport(JSON.stringify({ schema: EXPORT_SCHEMA, exported_at: NOW.toISOString(), workspace: 42, data: {} })), false);
});

test('round trip: buildExport → validateExport → expensesToCsv', () => {
  const data = {
    commitments: [
      { id: 'c1', kind: 'expense', title: 'પેટ્રોલ, "ફુલ"', category: 'fuel', amount: 300, due_at: '2026-12-26T09:00:00.000Z' },
      { id: 'c2', kind: 'task', title: 'દવા લેવી', category: null, amount: null, due_at: '2026-12-27T09:00:00.000Z' }
    ],
    vendors: [{ id: 'v1', name: 'રમેશ ઇલેક્ટ્રિશિયન' }]
  };
  const json = buildExport(data, META);
  assert.equal(validateExport(json), true);
  const back = JSON.parse(json);
  const csv = expensesToCsv(back.data.commitments);
  assert.equal(csv.slice(1).trimEnd().split('\r\n').length, 2);
  assert.ok(csv.includes('"પેટ્રોલ, ""ફુલ"""'));
});
