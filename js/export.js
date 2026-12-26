/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — EXPORT / BACKUP capability logic (pure functions, no DOM, zero dependencies).
// Used by the export flow and by tests/export.test.js.
//
// Everything here is pure except downloadText(), which is a thin browser stub that
// returns false (and does nothing) when `document` is not defined, so the module can
// be imported and tested under node.

export const EXPORT_SCHEMA = 'ds.export.v1';

// The workspace tables that a full backup carries.
export const TABLES = [
  'commitments', 'service_requests', 'vendors', 'vendor_quotes', 'call_attempts',
  'bookings', 'memory_items', 'reminders', 'learning_sessions'
];

export const CSV_COLUMNS = ['date', 'title', 'category', 'amount'];

const BOM = '\uFEFF';
const CRLF = '\r\n';

function asArray(v) {
  return Array.isArray(v) ? v : [];
}

function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

// Local calendar day, same convention as js/expenses.js dateKey().
function dateKey(d) {
  if (!d) return '';
  const dt = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isoNow(now) {
  if (now instanceof Date && !Number.isNaN(now.getTime())) return now.toISOString();
  if (typeof now === 'string' && !Number.isNaN(new Date(now).getTime())) return new Date(now).toISOString();
  return new Date().toISOString();
}

// Build the backup envelope as a JSON string.
//   data: { commitments: [...], vendors: [...], ... } (missing tables become [])
//         or a bare array, which is treated as the commitments table.
//   meta: { workspace, now }  — `now` is optional and exists so tests are deterministic.
export function buildExport(data, meta = {}) {
  const m = isPlainObject(meta) ? meta : {};
  const source = Array.isArray(data) ? { commitments: data } : (isPlainObject(data) ? data : {});
  const tables = {};
  for (const name of TABLES) tables[name] = asArray(source[name]);
  // Keep any extra tables the caller passed through as well.
  for (const key of Object.keys(source)) {
    if (!TABLES.includes(key)) tables[key] = asArray(source[key]);
  }
  const envelope = {
    schema: EXPORT_SCHEMA,
    exported_at: isoNow(m.now),
    workspace: m.workspace === undefined ? null : m.workspace,
    data: tables
  };
  return JSON.stringify(envelope, null, 2);
}

// RFC-4180 field: quote when the value holds a comma, quote, CR or LF; double the quotes.
export function csvField(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

// Expenses only (kind === 'expense'), columns: date,title,category,amount.
// Returns a UTF-8 BOM-prefixed CSV string with CRLF line endings, header first.
export function expensesToCsv(commitments) {
  const rows = asArray(commitments).filter((c) => c && c.kind === 'expense');
  const lines = [CSV_COLUMNS.join(',')];
  for (const c of rows) {
    const amount = c.amount === null || c.amount === undefined || c.amount === '' || Number.isNaN(Number(c.amount))
      ? ''
      : Number(c.amount);
    lines.push([
      csvField(dateKey(c.due_at || c.created_at)),
      csvField(c.title),
      csvField(c.category),
      csvField(amount)
    ].join(','));
  }
  return BOM + lines.join(CRLF) + CRLF;
}

// Browser download stub. No `document` (node, worker, tests) → no-op, returns false.
// A real document → click a temporary anchor, returns true.
export function downloadText(filename, text, mime = 'text/plain;charset=utf-8') {
  if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') return false;
  const name = String(filename || 'export.txt');
  const body = String(text === null || text === undefined ? '' : text);
  const blob = new Blob([body], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.style.display = 'none';
  if (document.body && typeof document.body.appendChild === 'function') document.body.appendChild(a);
  if (typeof a.click === 'function') a.click();
  if (a.parentNode && typeof a.parentNode.removeChild === 'function') a.parentNode.removeChild(a);
  if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  return true;
}

// True only for a well-formed ds.export.v1 envelope. Never throws.
export function validateExport(json) {
  try {
    const obj = typeof json === 'string' ? JSON.parse(json) : json;
    if (!isPlainObject(obj)) return false;
    if (obj.schema !== EXPORT_SCHEMA) return false;
    if (typeof obj.exported_at !== 'string' || Number.isNaN(new Date(obj.exported_at).getTime())) return false;
    if (!isPlainObject(obj.data)) return false;
    for (const key of Object.keys(obj.data)) {
      if (!Array.isArray(obj.data[key])) return false;
    }
    if (!('workspace' in obj)) return false;
    if (obj.workspace !== null && typeof obj.workspace !== 'object' && typeof obj.workspace !== 'string') return false;
    return true;
  } catch {
    return false;
  }
}
