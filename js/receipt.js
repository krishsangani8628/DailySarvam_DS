/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// receipt.js — pure logic for turning a Sarvam Document AI (Extract) receipt
// response into DailySarvam expense commitments.
//
// No dependencies, no side effects, no I/O. Every exported function is pure
// and tolerant of malformed input: anything that is not present in the source
// document comes back as null / [] rather than being invented.

// ---------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------

// Same category order as js/expenses.js CATEGORIES, first keyword match wins.
export const CATEGORIES = ['food', 'groceries', 'fuel', 'transport', 'medicine', 'utilities', 'bill', 'other'];

const CATEGORY_KEYWORDS = [
  ['fuel', ['પેટ્રોલ', 'ડીઝલ', 'બળતણ', 'સીએનજી', 'cng', 'petrol', 'diesel', 'fuel', 'પંપ', 'petroleum', 'gas station', 'filling station', 'indian oil', 'iocl', 'hpcl', 'bpcl']],
  ['groceries', ['કરિયાણું', 'કિરાણા', 'દૂધ', 'શાકભાજી', 'શાક', 'ફળ', 'ઘઉં', 'ચોખા', 'દાળ', 'આટો', 'સાબુ',
    'grocery', 'groceries', 'vegetable', 'milk', 'fruit', 'rice', 'dal', 'atta', 'soap', 'supermarket', 'provision',
    'kirana', 'general store', 'सब्ज़ी', 'दूध', 'किराना']],
  ['medicine', ['દવા', 'ડૉક્ટર', 'ડોક્ટર', 'હોસ્પિટલ', 'ટેબ્લેટ', 'medicine', 'doctor', 'hospital', 'tablet', 'pharmacy',
    'clinic', 'medical', 'chemist', 'दवा', 'डॉक्टर']],
  ['utilities', ['વીજળી', 'વીજબિલ', 'પાણી', 'ઇન્ટરનેટ', 'રિચાર્જ', 'વાયફાઈ', 'electricity', 'water bill', 'internet',
    'recharge', 'wifi', 'broadband', 'बिजली', 'पानी']],
  ['transport', ['રિક્ષા', 'ઓટો', 'બસ', 'ટ્રેન', 'મેટ્રો', 'ટેક્સી', 'ભાડું', 'કેબ', 'ટિકિટ', 'auto', 'rickshaw', 'bus',
    'train', 'metro', 'taxi', 'cab', 'uber', 'ola', 'fare', 'ticket', 'ऑटो', 'बस']],
  ['food', ['ખાવાનું', 'જમવાનું', 'નાસ્તો', 'ચા', 'કોફી', 'લંચ', 'ડિનર', 'ભોજન', 'ખાવા', 'મિઠાઈ', 'સ્વીગી', 'ઝોમેટો', 'હોટેલ',
    'food', 'lunch', 'dinner', 'breakfast', 'snack', 'tea', 'coffee', 'restaurant', 'swiggy', 'zomato', 'pizza',
    'burger', 'sweets', 'bakery', 'cafe', 'canteen', 'खाना', 'नाश्ता', 'चाय']],
  ['bill', ['બિલ', 'વેરો', 'કર', 'લોન', 'emi', 'ભાડું', 'વીમો', 'bill', 'tax', 'fees', 'fee', 'insurance', 'rent',
    'बिल', 'किराया']]
];

// Field aliases, in priority order (first match wins). Keys are compared
// case-insensitively with '_' / '-' / spaces removed.
const FIELD_ALIASES = {
  merchant: ['merchantname', 'merchant', 'vendorname', 'vendor', 'storename', 'store', 'shopname', 'shop',
    'sellername', 'seller', 'businessname', 'business', 'billfrom', 'suppliername', 'supplier'],
  date: ['date', 'invoicedate', 'billdate', 'receiptdate', 'purchasedate', 'transactiondate', 'dateofpurchase',
    'dateofissue', 'issuedate', 'issueddate', 'billingdate'],
  amount: ['grandtotal', 'totalamount', 'totalpayable', 'invoiceTotal', 'invoicetotal', 'receipttotal', 'billtotal',
    'billamount', 'total', 'amount', 'amountpayable', 'payable', 'netamount', 'netpayable', 'totalbill'],
  tax: ['taxamount', 'totaltax', 'tax', 'gstamount', 'gst', 'vatamount', 'vat'],
  items: ['lineitems', 'items', 'itemlist', 'itemdetails', 'products', 'purchases', 'lineitemlist', 'itemisedlist',
    'itemizedlist']
};

const SUB_TAX_ALIASES = { cgst: ['cgst', 'cgstamount'], sgst: ['sgst', 'sgstamount'] };

const ITEM_NAME_KEYS = ['name', 'itemname', 'description', 'title', 'product', 'productname', 'particulars', 'item', 'label'];
const ITEM_AMOUNT_KEYS = ['amount', 'total', 'price', 'itemtotal', 'value', 'lineamount', 'rate', 'cost'];

// Wrapper keys a Document AI response may nest the real fields under.
const CONTAINER_HINTS = ['fields', 'field', 'data', 'result', 'results', 'response', 'output', 'document',
  'documents', 'extraction', 'extracted', 'entities', 'annotations', 'values', 'receipt', 'payload', 'content'];

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const normKey = (k) => String(k).toLowerCase().replace(/[\s_-]+/g, '');

function pad2(n) { return String(n).padStart(2, '0'); }

function validYMD(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

const MONTHS = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6,
  jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11,
  dec: 12, december: 12
};

// Turn a raw date-ish value into 'YYYY-MM-DD', or null when it cannot be
// understood with confidence. Day-first (dd/mm/yyyy) is assumed when both parts
// are <= 12 (Indian convention); mm/dd/yyyy is used only when the second part
// is > 12 and the first is not.
export function normalizeDate(raw) {
  if (raw == null) return null;
  if (raw instanceof Date) {
    if (Number.isNaN(raw.getTime())) return null;
    return `${raw.getFullYear()}-${pad2(raw.getMonth() + 1)}-${pad2(raw.getDate())}`;
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const s = String(Math.trunc(raw));
    if (s.length === 8) return normalizeDate(s);
    return null;
  }
  const s = String(raw).trim().replace(/\u00a0/g, ' ');
  if (!s) return null;

  // 2026-12-26, 2026/12/26, 2026.12.26 (optionally with a time part)
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/);
  if (m) return validYMD(Number(m[1]), Number(m[2]), Number(m[3]));

  // 20261226
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return validYMD(Number(m[1]), Number(m[2]), Number(m[3]));

  // 26/12/2026, 26-12-2026, 26.12.2026, 12/26/2026, 26/12/26
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:[T\s].*)?$/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    let y = Number(m[3]);
    if (m[3].length === 2) y = y <= 79 ? 2000 + y : 1900 + y;
    if (a > 12 && b <= 12) return validYMD(y, b, a);   // dd/mm/yyyy
    if (b > 12 && a <= 12) return validYMD(y, a, b);   // mm/dd/yyyy
    return validYMD(y, b, a);                          // ambiguous → day first
  }

  // 26 Dec 2026 / 26-Dec-2026 / 26 December 2026
  m = s.match(/^(\d{1,2})[\s.-]*([A-Za-z]{3,9})[\s.,-]+(\d{2,4})$/);
  if (m) {
    const mon = MONTHS[m[2].toLowerCase()];
    let y = Number(m[3]);
    if (m[3].length === 2) y = y <= 79 ? 2000 + y : 1900 + y;
    if (mon) return validYMD(y, mon, Number(m[1]));
    return null;
  }

  // Dec 26, 2026 / December 26 2026
  m = s.match(/^([A-Za-z]{3,9})[\s.]+(\d{1,2})(?:st|nd|rd|th)?[\s,]+(\d{4})$/);
  if (m) {
    const mon = MONTHS[m[1].toLowerCase()];
    if (mon) return validYMD(Number(m[3]), mon, Number(m[2]));
    return null;
  }

  return null;
}

// Parse a money-ish value into a finite number, or null. Handles ₹ / Rs / INR
// prefixes, Indian digit grouping (1,23,456.78) and plain numbers. A value that
// is only a percentage (e.g. "GST 18%") is NOT a money amount → null.
export function parseMoney(raw) {
  if (raw == null) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? round2(raw) : null;
  if (typeof raw !== 'string') return null;
  const s = raw.trim();
  if (!s) return null;
  const hasCurrency = /[₹$€£]|\brs\.?\b|\binr\b|રૂ|रु/i.test(s);
  const hasPercent = /%/.test(s) || /\bpercent\b/i.test(s);
  if (hasPercent && !hasCurrency) return null;
  const m = s.replace(/[\u00a0\u2009]/g, ' ').match(/-?\d[\d,\s]*(?:\.\d+)?/);
  if (!m) return null;
  const cleaned = m[0].replace(/[\s,]/g, '');
  if (!/^-?\d+(?:\.\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? round2(n) : null;
}

function round2(n) { return Math.round(n * 100) / 100; }

function cleanText(raw) {
  if (raw == null) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? String(raw) : null;
  if (typeof raw !== 'string') return null;
  const s = raw.replace(/\s+/g, ' ').trim();
  return s ? s : null;
}

// ---------------------------------------------------------------------------
// Locating values inside an arbitrary Document AI response
// ---------------------------------------------------------------------------

// Unwrap the usual Document AI value envelopes: {value}, {text}, {content},
// {string_value}, {normalized_value: {text}}, {amount: {value}}, etc.
function unwrapScalar(v, depth = 0) {
  if (v == null || depth > 6) return null;
  if (typeof v === 'string' || typeof v === 'number') return v;
  if (typeof v === 'boolean') return null;
  if (Array.isArray(v)) {
    if (v.length === 0) return null;
    const first = unwrapScalar(v[0], depth + 1);
    return first;
  }
  if (isObj(v)) {
    for (const k of ['value', 'text', 'content', 'string_value', 'stringValue', 'raw_value', 'rawValue',
      'normalized_value', 'normalizedValue', 'amount', 'display_value', 'displayValue', 'result', 'data']) {
      if (k in v) {
        const inner = unwrapScalar(v[k], depth + 1);
        if (inner != null && inner !== '') return inner;
      }
    }
  }
  return null;
}

// A response may be a map {key: value} or a list of entities
// [{name|key|field|field_name|type|label: 'merchant', value: '...'}, ...].
// This flattens both into a list of {key, value} pairs.
function collectPairs(node, out = [], depth = 0, seen = new Set()) {
  if (node == null || depth > 8) return out;
  if (Array.isArray(node)) {
    for (const el of node) {
      if (isObj(el)) {
        const label = el.name ?? el.key ?? el.field ?? el.field_name ?? el.fieldName ?? el.type ?? el.label
          ?? el.entity_type ?? el.entityType;
        if (typeof label === 'string' && label) {
          const val = 'value' in el ? el.value
            : 'text' in el ? el.text
              : 'content' in el ? el.content
                : 'string_value' in el ? el.string_value
                  : 'stringValue' in el ? el.stringValue
                    : 'values' in el ? el.values
                      : 'normalized_value' in el ? el.normalized_value : undefined;
          if (val !== undefined) out.push({ key: label, value: val });
          else out.push({ key: label, value: el });
        }
      }
      collectPairs(el, out, depth + 1, seen);
    }
    return out;
  }
  if (!isObj(node)) return out;
  if (seen.has(node)) return out;
  seen.add(node);
  for (const [k, v] of Object.entries(node)) {
    out.push({ key: k, value: v });
    if (isObj(v) || Array.isArray(v)) collectPairs(v, out, depth + 1, seen);
  }
  return out;
}

// Find the raw value stored under any of the aliases (first alias, then first
// occurrence in document order wins). Lists of items are returned untouched.
function findRawField(pairs, aliases) {
  for (const alias of aliases) {
    const target = normKey(alias);
    for (const { key, value } of pairs) {
      if (normKey(key) === target && value != null) return { found: true, value };
    }
  }
  return { found: false, value: null };
}

// Same, but unwrapped to a scalar (string / number).
function findField(pairs, aliases) {
  for (const alias of aliases) {
    const target = normKey(alias);
    for (const { key, value } of pairs) {
      if (normKey(key) === target) {
        const raw = unwrapScalar(value);
        if (raw != null && raw !== '') return { found: true, value: raw };
      }
    }
  }
  return { found: false, value: null };
}

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

function normalizeItem(entry) {
  if (entry == null) return null;
  if (typeof entry === 'string') {
    const s = cleanText(entry);
    if (!s) return null;
    return { name: s, amount: null };
  }
  if (typeof entry === 'number') {
    return Number.isFinite(entry) ? { name: null, amount: round2(entry) } : null;
  }
  if (!isObj(entry)) return null;

  let name = null;
  let amount = null;
  // Direct keys on the item object.
  for (const [k, v] of Object.entries(entry)) {
    const nk = normKey(k);
    if (name == null && ITEM_NAME_KEYS.some((a) => normKey(a) === nk)) {
      const s = cleanText(unwrapScalar(v));
      if (s) name = s;
    }
    if (amount == null && ITEM_AMOUNT_KEYS.some((a) => normKey(a) === nk)) {
      const n = parseMoney(unwrapScalar(v));
      if (n != null) amount = n;
    }
  }
  // Nested shapes such as {name: {value: '...'}, amount: {value: '...'}} or
  // {fields: {...}} are covered by unwrapScalar / a shallow second pass.
  if ((name == null || amount == null) && isObj(entry.fields)) {
    const nested = normalizeItem(entry.fields);
    if (nested) {
      if (name == null) name = nested.name;
      if (amount == null) amount = nested.amount;
    }
  }
  if (name == null && amount == null) return null;
  return { name, amount };
}

function normalizeItems(raw) {
  if (raw == null) return [];
  const out = [];
  if (Array.isArray(raw)) {
    for (const el of raw) {
      const item = normalizeItem(el);
      if (item) out.push(item);
    }
    return out;
  }
  if (typeof raw === 'string') {
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      // A trailing price on the line, e.g. "Milk 2L  120.00"
      const m = line.match(/^(.*\S)\s+[₹$€]?\s*(\d[\d,]*(?:\.\d+)?)$/);
      if (m) out.push({ name: cleanText(m[1]), amount: parseMoney(m[2]) });
      else out.push({ name: cleanText(line), amount: null });
    }
    return out;
  }
  if (isObj(raw)) {
    // {items: [...]} / {line_items: [...]} wrapper, or a single item object.
    for (const k of Object.keys(raw)) {
      if (Array.isArray(raw[k])) return normalizeItems(raw[k]);
    }
    const single = normalizeItem(raw);
    if (single) out.push(single);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Extract receipt fields from a Document AI (Extract) response of any shape.
 *
 * @param {any} docAiJson
 * @returns {{merchant: string|null, date: string|null, amount: number|null,
 *            tax: number|null, items: Array<{name: string|null, amount: number|null}>}}
 *   date is normalised to 'YYYY-MM-DD' when parseable, otherwise the raw
 *   trimmed string; every absent value is null and items defaults to [].
 */
export function parseReceiptFields(docAiJson) {
  const empty = { merchant: null, date: null, amount: null, tax: null, items: [] };
  if (docAiJson == null) return empty;

  let parsed = docAiJson;
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed); } catch { return empty; }
    if (parsed == null) return empty;
  }
  if (typeof parsed !== 'object') return empty;

  const pairs = collectPairs(parsed);

  const merchantRaw = findField(pairs, FIELD_ALIASES.merchant);
  const dateRaw = findField(pairs, FIELD_ALIASES.date);
  const amountRaw = findField(pairs, FIELD_ALIASES.amount);
  const taxRaw = findField(pairs, FIELD_ALIASES.tax);
  const itemsRaw = findRawField(pairs, FIELD_ALIASES.items);

  let tax = taxRaw.found ? parseMoney(taxRaw.value) : null;
  if (tax == null) {
    const cgst = findField(pairs, SUB_TAX_ALIASES.cgst);
    const sgst = findField(pairs, SUB_TAX_ALIASES.sgst);
    const c = cgst.found ? parseMoney(cgst.value) : null;
    const s = sgst.found ? parseMoney(sgst.value) : null;
    if (c != null || s != null) tax = round2((c || 0) + (s || 0));
  }

  let date = null;
  if (dateRaw.found) {
    const iso = normalizeDate(dateRaw.value);
    date = iso || cleanText(dateRaw.value);
  }

  const items = itemsRaw.found ? normalizeItems(itemsRaw.value) : [];

  return {
    merchant: merchantRaw.found ? cleanText(merchantRaw.value) : null,
    date,
    amount: amountRaw.found ? parseMoney(amountRaw.value) : null,
    tax,
    items
  };
}

/** Category detection by keyword over the receipt's merchant + item names. */
export function detectReceiptCategory(fields) {
  const f = isObj(fields) ? fields : {};
  const hay = [
    f.merchant || '',
    ...(Array.isArray(f.items) ? f.items.map((it) => (it && it.name) || '') : [])
  ].join(' ').toLowerCase();
  for (const [cat, words] of CATEGORY_KEYWORDS) {
    if (words.some((w) => hay.includes(String(w).toLowerCase()))) return cat;
  }
  return 'other';
}

/**
 * Build a DailySarvam commitment draft from parsed receipt fields.
 * Returns null when there is no usable amount (an expense without an amount
 * would have to be invented).
 *
 * @param {{merchant?: string|null, date?: string|null, amount?: number|null,
 *          tax?: number|null, items?: Array<{name?: string|null}>}} fields
 * @param {Date|string} [now]
 * @returns {{kind: 'expense', title: string, amount: number,
 *            category: string, due_at: string}|null}
 */
export function receiptToExpense(fields, now = new Date()) {
  if (!isObj(fields)) return null;
  const amount = parseMoney(fields.amount);
  if (amount == null) return null;

  const merchant = cleanText(fields.merchant);
  const firstItem = Array.isArray(fields.items)
    ? fields.items.map((it) => cleanText(it && it.name)).find(Boolean) || null
    : null;
  const title = merchant || firstItem || 'Receipt';

  let nowDate = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(nowDate.getTime())) nowDate = new Date();

  const iso = normalizeDate(fields.date);
  const dueAt = iso ? `${iso}T00:00:00.000Z` : nowDate.toISOString();

  return {
    kind: 'expense',
    title,
    amount,
    category: detectReceiptCategory(fields),
    due_at: dueAt
  };
}

/**
 * Check that the fields needed to record an expense are present and sane.
 * merchant, date and amount are required; tax and items are optional.
 *
 * @param {any} fields
 * @returns {{ok: boolean, missing: string[]}}
 */
export function validateReceiptFields(fields) {
  const f = isObj(fields) ? fields : {};
  const missing = [];

  if (!cleanText(f.merchant)) missing.push('merchant');

  const iso = normalizeDate(f.date);
  if (!iso) missing.push('date');

  const amount = parseMoney(f.amount);
  if (amount == null || !(amount > 0)) missing.push('amount');

  return { ok: missing.length === 0, missing };
}

/**
 * JSON schema for a Sarvam Document AI (Extract) call on a receipt.
 * A fresh object is returned on every call.
 */
export function buildExtractSchema() {
  return {
    type: 'object',
    description: 'Fields extracted from a purchase receipt or bill.',
    properties: {
      merchant: {
        type: ['string', 'null'],
        description: 'Name of the shop, vendor or business printed on the receipt.'
      },
      date: {
        type: ['string', 'null'],
        description: 'Date of purchase, as YYYY-MM-DD when it can be determined.'
      },
      amount: {
        type: ['number', 'null'],
        description: 'Grand total paid on the receipt, in rupees, without a currency symbol.'
      },
      tax: {
        type: ['number', 'null'],
        description: 'Total tax / GST amount charged, in rupees. Null if not shown as an amount.'
      },
      items: {
        type: 'array',
        description: 'Line items printed on the receipt. Empty array if none are legible.',
        items: {
          type: 'object',
          properties: {
            name: { type: ['string', 'null'], description: 'Item name or description.' },
            amount: { type: ['number', 'null'], description: 'Line total for this item in rupees.' }
          },
          required: ['name'],
          additionalProperties: false
        }
      }
    },
    required: ['merchant', 'date', 'amount', 'tax', 'items'],
    additionalProperties: false
  };
}
