/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — SAVE capability logic (pure functions, no DOM, zero dependencies).
// Used by the money page and by the tests in tests/expenses.test.js.

export const CATEGORIES = ['food', 'groceries', 'fuel', 'transport', 'medicine', 'utilities', 'bill', 'other'];

export const CATEGORY_LABEL_KEYS = {
  food: 'cat_food', groceries: 'cat_groceries', fuel: 'cat_fuel', transport: 'cat_transport',
  medicine: 'cat_medicine', utilities: 'cat_utilities', bill: 'cat_bill', other: 'cat_other'
};

// Order matters: the first category whose keyword matches wins.
const CATEGORY_KEYWORDS = [
  ['fuel', ['પેટ્રોલ', 'ડીઝલ', 'બળતણ', 'સીએનજી', 'cng', 'petrol', 'diesel', 'fuel', 'પંપ']],
  ['groceries', ['કરિયાણું', 'કિરાણા', 'દૂધ', 'શાકભાજી', 'શાક', 'ફળ', 'ઘઉં', 'ચોખા', 'દાળ', 'આટો', 'સાબુ',
    'grocery', 'groceries', 'vegetable', 'milk', 'fruit', 'rice', 'dal', 'atta', 'soap', 'supermarket', 'provision', 'सब्ज़ी', 'दूध', 'किराना']],
  ['medicine', ['દવા', 'ડૉક્ટર', 'ડોક્ટર', 'હોસ્પિટલ', 'ટેબ્લેટ', 'medicine', 'doctor', 'hospital', 'tablet', 'pharmacy', 'clinic', 'दवा', 'डॉक्टर']],
  ['utilities', ['વીજળી', 'વીજબિલ', 'પાણી', 'ઇન્ટરનેટ', 'ઇન્ટરનેટ બિલ', 'રિચાર્જ', 'વાયફાઈ', 'electricity', 'water bill', 'internet', 'recharge', 'wifi', 'broadband', 'बिजली', 'पानी']],
  ['transport', ['રિક્ષા', 'ઓટો', 'બસ', 'ટ્રેન', 'મેટ્રો', 'ટેક્સી', 'ભાડું', 'કેબ', 'ટિકિટ', 'auto', 'rickshaw', 'bus', 'train', 'metro', 'taxi', 'cab', 'uber', 'ola', 'fare', 'ticket', 'ऑटो', 'बस']],
  ['food', ['ખાવાનું', 'જમવાનું', 'નાસ્તો', 'ચા', 'કોફી', 'લંચ', 'ડિનર', 'ભોજન', 'ખાવા', 'મિઠાઈ', 'સ્વીગી', 'ઝોમેટો', 'હોટેલ',
    'food', 'lunch', 'dinner', 'breakfast', 'snack', 'tea', 'coffee', 'restaurant', 'swiggy', 'zomato', 'pizza', 'burger', 'sweets', 'खाना', 'नाश्ता', 'चाय']],
  ['bill', ['બિલ', 'વેરો', 'કર', 'લોન', 'emi', 'ભાડું', 'વીમો', 'bill', 'tax', 'fees', 'fee', 'insurance', 'rent', 'बिल', 'किराया']]
];

const CURRENCY_RE = /(?:₹\s*|rs\.?\s*|inr\s*|રૂ\.?\s*|રૂપિયા\s*|रु\.?\s*|रुपये?\s*)(\d[\d,]*(?:\.\d+)?)/i;
const WORD_AMOUNT_RE = /(\d[\d,]*(?:\.\d+)?)\s*(?:રૂપિયા|रुपये|rupees?)/i;
const SPEND_HINT_RE = /થયું|થયા|થઈ|ખર્ચ|ગયા|spent|ચૂકવ્યા|खर्च|हुए/i;

export function detectCategory(text) {
  const s = String(text || '').toLowerCase();
  for (const [cat, words] of CATEGORY_KEYWORDS) {
    if (words.some((w) => s.includes(w.toLowerCase()))) return cat;
  }
  return 'other';
}

export function parseAmount(text, opts = {}) {
  const s = String(text || '');
  let m = s.match(CURRENCY_RE);
  if (!m) m = s.match(WORD_AMOUNT_RE);
  if (!m && opts.allowBare && SPEND_HINT_RE.test(s)) m = s.match(/(?:^|\s)(\d[\d,]*(?:\.\d+)?)(?=\s|$)/);
  if (!m) return null;
  const n = Number(String(m[1]).replace(/,/g, ''));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}

export function cleanExpenseTitle(text) {
  let s = String(text || '');
  s = s.replace(CURRENCY_RE, ' ').replace(WORD_AMOUNT_RE, ' ');
  s = s.replace(/(?:^|\s)\d[\d,]*(?:\.\d+)?(?=\s|$)/g, ' ');
  s = s.replace(/^(આજે|ગઈકાલે|કાલે|today|yesterday|आज|कल)\s+/i, '');
  s = s.replace(/[.।!]+\s*$/, '');
  s = s.replace(/\s*(થયું|થયા|થઈ|ગયું|ગયા|ખર્ચ થયો|થયો|ખર્ચ|spent|हुए|हुआ|खर्च)\s*$/i, '');
  s = s.replace(/\s+/g, ' ').replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '').trim();
  return s || 'ખર્ચ';
}

// "આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું."
// → 3 expenses, total ₹1,000.
// Counts currency-marked amounts in a piece of text ("₹450 ... ₹300" → 2).
export function countAmounts(text) {
  const m = String(text || '').match(/(?:₹|rs\.?\s*|inr\s*|રૂ\.?\s*|રૂપિયા\s*|रु\.?\s*|रुपये?\s*)\d[\d,]*(?:\.\d+)?/gi);
  return m ? m.length : 0;
}

// A part that holds more than one amount ("પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250") is split further.
export function splitAmountChunks(part) {
  const s = String(part || '').trim();
  if (countAmounts(s) > 1) return s.split(/\s+(?:અને|and)\s+/i).map((x) => x.trim()).filter(Boolean);
  return [s];
}

// Split a sentence into list items on comma / semicolon / newline / danda, but NEVER
// on the comma inside a number such as ₹1,200 or ₹1,20,000 (Indian grouping).
export function splitSegments(text) {
  const guarded = String(text || '').replace(/(\d),(?=\d)/g, '$1\u0000');
  return guarded.split(/[,\n;।]+/).map((s) => s.replace(/\u0000/g, ','));
}

export function parseExpenseText(text, now = new Date()) {
  const out = [];
  const raw = String(text || '').trim();
  if (!raw) return out;
  for (const seg of splitSegments(raw)) {
    for (const part of splitAmountChunks(seg.trim())) {
      if (!part) continue;
      const amount = parseAmount(part, { allowBare: true });
      if (amount == null) continue;
      out.push({
        kind: 'expense',
        title: cleanExpenseTitle(part),
        amount,
        category: detectCategory(part),
        due_at: now.toISOString()
      });
    }
  }
  return out;
}

export function sumAmounts(list) {
  return Math.round((Array.isArray(list) ? list : []).reduce((a, c) => a + (Number(c && c.amount) || 0), 0) * 100) / 100;
}

export function dateKey(d) {
  const dt = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function sumByCategory(list) {
  const map = {};
  for (const c of Array.isArray(list) ? list : []) {
    const key = CATEGORIES.includes(c.category) ? c.category : 'other';
    map[key] = (map[key] || 0) + (Number(c.amount) || 0);
  }
  return Object.keys(map)
    .map((category) => ({ category, total: Math.round(map[category] * 100) / 100 }))
    .sort((a, b) => b.total - a.total);
}

export function dailyTotals(list) {
  const map = {};
  for (const c of Array.isArray(list) ? list : []) {
    const k = dateKey(c.due_at || c.created_at);
    if (!k) continue;
    map[k] = (map[k] || 0) + (Number(c.amount) || 0);
  }
  return Object.keys(map).sort().map((date) => ({ date, total: Math.round(map[date] * 100) / 100 }));
}

export function monthlyTotal(list, now = new Date()) {
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return sumAmounts((Array.isArray(list) ? list : []).filter((c) => dateKey(c.due_at || c.created_at).startsWith(prefix)));
}

export function budgetStatus(spent, budget) {
  const s = Number(spent) || 0;
  const b = Number(budget) || 0;
  if (b <= 0) return { set: false, spent: s, budget: 0, pct: 0, remaining: 0, over: 0 };
  const remaining = Math.round((b - s) * 100) / 100;
  return {
    set: true,
    spent: s,
    budget: b,
    pct: Math.round((s / b) * 100),
    remaining: Math.max(remaining, 0),
    over: remaining < 0 ? Math.abs(remaining) : 0
  };
}

export function pendingPayments(list, now = new Date()) {
  return (Array.isArray(list) ? list : []).filter((c) => c.kind === 'payment'
    && c.status !== 'verified' && c.status !== 'done');
}

export function paymentDirection(c) {
  return (c && c.meta && c.meta.direction === 'payable') ? 'payable' : 'receivable';
}

export function formatINR(n) {
  const num = Number(n) || 0;
  try {
    return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: num % 1 === 0 ? 0 : 2 }).format(num);
  } catch {
    return '₹' + num;
  }
}
