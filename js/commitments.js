/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — DO / SHARE core engine logic (pure functions, no DOM, zero dependencies).
// One commitments table drives all four capabilities: DO=task, SAVE=expense/payment, LEARN=practice.

import { parseAmount, detectCategory, cleanExpenseTitle, dateKey, sumAmounts, splitAmountChunks, splitSegments } from './expenses.js';
import { localeFor } from './locale.js';

export const KINDS = ['task', 'expense', 'payment', 'practice'];
export const STATUSES = ['pending', 'confirmed', 'done', 'verified'];

const MONTH_ALIASES = [
  ['જાન્યુઆરી|જાન્યુ|january|jan|जनवरी|जन', 0],
  ['ફેબ્રુઆરી|ફેબ|february|feb|फ़रवरी|फरवरी|फर', 1],
  ['માર્ચ|march|mar|मार्च', 2],
  ['એપ્રિલ|એપ્ર|april|apr|अप्रैल|अप्रै', 3],
  ['મે|may|मई', 4],
  ['જૂન|જુન|june|jun|जून', 5],
  ['જુલાઈ|જુલાઇ|july|jul|जुलाई', 6],
  ['ઓગસ્ટ|ઑગસ્ટ|august|aug|अगस्त', 7],
  ['સપ્ટેમ્બર|સપ્ટે|september|sep|सितंबर|सितम्बर', 8],
  ['ઓક્ટોબર|ઑક્ટો|october|oct|अक्टूबर', 9],
  ['નવેમ્બર|નવે|november|nov|नवंबर', 10],
  ['ડિસેમ્બર|ડિસે|december|dec|दिसंबर', 11]
];

const DAY_WORDS = [
  [/પરમદિવસે|day after tomorrow|परसों/i, 2],
  [/આવતીકાલે|કાલે|tomorrow|कल/i, 1],
  [/આજે|today|आज/i, 0]
];

const EVENING_RE = /સાંજે|રાત્રે|બપોરે|शाम|रात|दोपहर|evening|night|afternoon|\bpm\b/i;
const MORNING_RE = /સવારે|सुबह|morning|\bam\b/i;
const PAYMENT_RE = /invoice|inv[-\s]?\d|બાકી|ચૂકવવા|ચૂકવવાના|ઉધાર|આપવાના|લેવાના|due|pending|payment|પેમેન્ટ/i;
const PERSON_RE = /(મમ્મી|પપ્પા|દાદા|દાદી|ભાઈ|બહેન|પત્ની|પતિ|દીકરો|દીકરી|mummy|papa|dad|mom)/i;

export function stripCodeFences(s) {
  return String(s || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
}

// Server-validated too (api/sarvam-proxy.js). Returns [] when the text is not JSON.
export function parseExtractResponse(raw) {
  let s = stripCodeFences(raw);
  if (typeof raw === 'object' && raw) s = raw;
  let obj = s;
  if (typeof s === 'string') {
    const a = s.indexOf('{');
    const b = s.lastIndexOf('}');
    const arrA = s.indexOf('[');
    const arrB = s.lastIndexOf(']');
    let parsed = false;
    if (a !== -1 && b > a) { try { obj = JSON.parse(s.slice(a, b + 1)); parsed = true; } catch { /* try array next */ } }
    if (!parsed && arrA !== -1 && arrB > arrA) { try { obj = JSON.parse(s.slice(arrA, arrB + 1)); parsed = true; } catch { return []; } }
    if (!parsed) return [];
  }
  const arr = Array.isArray(obj) ? obj
    : Array.isArray(obj.items) ? obj.items
      : Array.isArray(obj.commitments) ? obj.commitments
        : (obj && (obj.kind || obj.title)) ? [obj] : [];
  return arr
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({
      kind: KINDS.includes(x.kind) ? x.kind : 'task',
      title: String(x.title || x.name || '').trim().slice(0, 200),
      amount: x.amount == null || x.amount === '' || Number.isNaN(Number(x.amount)) ? null : Number(x.amount),
      person: x.person ? String(x.person).slice(0, 120) : null,
      counterparty: x.counterparty ? String(x.counterparty).slice(0, 120) : (x.person ? String(x.person).slice(0, 120) : null),
      due_at: x.due_at ? String(x.due_at).slice(0, 40) : null,
      category: x.category ? String(x.category).slice(0, 60) : null,
      meta: x.meta && typeof x.meta === 'object' ? x.meta : {}
    }))
    .filter((x) => x.title);
}

export function parseDue(text, now = new Date()) {
  const s = String(text || '');
  if (!s.trim()) return null;

  let offset = null;
  for (const [re, off] of DAY_WORDS) { if (re.test(s)) { offset = off; break; } }

  // explicit date: "28 Dec", "28/12", "2026-12-28"
  let y = null; let mo = null; let d = null;
  const iso = s.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (iso) { y = +iso[1]; mo = +iso[2] - 1; d = +iso[3]; }
  if (d === null) {
    const num = s.match(/\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/);
    if (num) {
      d = +num[1]; mo = +num[2] - 1;
      if (num[3]) y = num[3].length === 2 ? 2000 + +num[3] : +num[3];
      if (mo > 11) { const t = d; d = mo + 1; mo = t - 1; }
    }
  }
  if (d === null) {
    for (const [alias, monthIndex] of MONTH_ALIASES) {
      const after = s.match(new RegExp('(\\d{1,2})\\s*(?:st|nd|rd|th)?\\s*(?:' + alias + ')', 'i'));
      const before = s.match(new RegExp('(?:' + alias + ')\\s*(\\d{1,2})', 'i'));
      const hit = after || before;
      if (hit) { d = +hit[1]; mo = monthIndex; break; }
    }
  }

  // time: "10 વાગ્યે", "10:30", "10 am"
  let hour = null; let minute = 0;
  const tm = s.match(/(\d{1,2})(?::(\d{2}))?\s*(?:વાગ્યે|વાગે|वजे|बजे|o'?clock|am|pm)/i);
  if (tm) {
    hour = +tm[1];
    minute = tm[2] ? +tm[2] : 0;
    if (EVENING_RE.test(s) && hour < 12) hour += 12;
    if (MORNING_RE.test(s) && hour === 12) hour = 0;
  }

  let out = null;
  if (d !== null && mo !== null && mo >= 0 && mo <= 11 && d >= 1 && d <= 31) {
    out = new Date(y || now.getFullYear(), mo, d, hour === null ? 10 : hour, minute, 0, 0);
    if (!y && out.getTime() < now.getTime() - 24 * 3600 * 1000) out.setFullYear(out.getFullYear() + 1);
  } else if (offset !== null) {
    const h = hour === null ? (offset === 0 ? 18 : 9) : hour;
    out = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, h, minute, 0, 0);
  } else if (hour !== null) {
    out = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
    if (out.getTime() < now.getTime()) out.setDate(out.getDate() + 1);
  }
  return out ? out.toISOString() : null;
}

function stripDuePhrase(text) {
  let s = String(text || '');
  s = s.replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ');
  s = s.replace(/\b\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?\b/g, ' ');
  for (const [alias] of MONTH_ALIASES) {
    s = s.replace(new RegExp('\\d{1,2}\\s*(?:st|nd|rd|th)?\\s*(?:' + alias + ')', 'gi'), ' ');
    s = s.replace(new RegExp('(?:' + alias + ')\\s*\\d{1,2}', 'gi'), ' ');
  }
  s = s.replace(/(પરમદિવસે|આવતીકાલે|કાલે|આજે|tomorrow|today|day after tomorrow|आज|कल)/gi, ' ');
  s = s.replace(/(સવારે|સાંજે|બપોરે|રાત્રે|सुबह|शाम|दोपहर|रात|morning|evening|afternoon|night)/gi, ' ');
  s = s.replace(/\d{1,2}(?::\d{2})?\s*(?:વાગ્યે|વાગે|वजे|बजे|o'?clock|am|pm)/gi, ' ');
  return s.replace(/\s+/g, ' ').trim();
}

function trimParticles(text) {
  let s = String(text || '').trim();
  const tails = [
    /\s+(?:છે|છ|કરવો|કરવી|કરવું|કરવાનું|કરવાનો|કરવાની|લેવાની|લેવાનું|લેવાનો|જવાનું|જવાની|કરો|આપવું|આપવાનું|ભરવાનું)$/u,
    /\s+(?:है|हैं|करना|करनी|करना है|लेना है)$/u,
    /\s+(?:to do|to call|to pay)$/i
  ];
  for (let i = 0; i < 3; i++) {
    const before = s;
    for (const re of tails) s = s.replace(re, '');
    s = s.trim();
    if (s === before) break;
  }
  return s.replace(/^[\s,;:\-–—]+|[\s,;:\-–—]+$/g, '').trim();
}

function extractPerson(chunk) {
  const m = String(chunk || '').match(/([A-Za-z][A-Za-z0-9&.\s]{1,30}?)ને/);
  if (m) return m[1].trim();
  const p = String(chunk || '').match(PERSON_RE);
  return p ? p[1] : null;
}

function classifyChunk(chunk, now, sourceText) {
  const amount = parseAmount(chunk, { allowBare: true });
  const due = parseDue(chunk, now);
  const paymentish = PAYMENT_RE.test(chunk);

  if (amount != null && paymentish) {
    const inv = chunk.match(/\b(INV[-_ ]?[\w\d]+)\b/i);
    return {
      kind: 'payment', title: trimParticles(stripDuePhrase(chunk)) || 'પેમેન્ટ', amount,
      category: null, counterparty: extractPerson(chunk), person: extractPerson(chunk),
      due_at: due, status: 'pending',
      meta: { invoice: inv ? inv[1].toUpperCase() : null, direction: /આપવાના|payable|દેવું/i.test(chunk) ? 'payable' : 'receivable' }
    };
  }
  if (amount != null) {
    return {
      kind: 'expense', title: cleanExpenseTitle(chunk), amount,
      category: detectCategory(chunk), person: null, counterparty: null,
      due_at: now.toISOString(), status: 'confirmed', meta: {}
    };
  }
  if (paymentish) {
    return {
      kind: 'payment', title: trimParticles(stripDuePhrase(chunk)) || 'પેમેન્ટ', amount: null,
      category: null, counterparty: extractPerson(chunk), person: extractPerson(chunk),
      due_at: due, status: 'pending',
      meta: { invoice: null, direction: /આપવાના|payable|દેવું/i.test(chunk) ? 'payable' : 'receivable' }
    };
  }
  const title = trimParticles(stripDuePhrase(chunk)) || trimParticles(chunk) || String(sourceText).slice(0, 80);
  // a connector or punctuation alone is not a commitment
  if (!title || !/[\p{L}\p{N}]/u.test(title) || /^(અને|કે|અથવા|and|or)$/i.test(title)) return null;
  return {
    kind: 'task', title, amount: null, category: null,
    person: extractPerson(chunk), counterparty: null, due_at: due, status: 'pending', meta: {}
  };
}

// Offline / no-proxy extraction. Deterministic, testable, always available.
// "કાલે સવારે 10 વાગ્યે મિટિંગ છે, મમ્મીની દવા લેવાની છે અને Plumberને ફોન કરવો છે."
// → 3 task commitments, due_at tomorrow 10:00 on the first.
export function localExtract(text, now = new Date()) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  // A structured payment line: "ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending".
  if (/[\/|]/.test(raw) && PAYMENT_RE.test(raw)) {
    const line = parsePaymentLine(raw, now);
    if (line) return [line];
  }
  const items = [];
  for (const seg of splitSegments(raw)) {
    const part = seg.trim();
    if (!part) continue;
    const hasAmount = parseAmount(part, { allowBare: true }) != null;
    const chunks = hasAmount
      ? splitAmountChunks(part)
      : part.split(/\s+(?:અને|and)\s+/i).map((s) => s.trim()).filter(Boolean);
    for (const chunk of chunks) {
      const item = classifyChunk(chunk, now, raw);
      if (item) items.push(item);
    }
  }
  return items;
}

// "ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending"
export function parsePaymentLine(text, now = new Date()) {
  const parts = String(text || '').split(/[\/|]+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  let amount = null; let invoice = null; let due = null; let party = null;
  let status = 'pending'; let direction = 'receivable';
  for (const p of parts) {
    const a = parseAmount(p);
    if (a != null && amount == null) { amount = a; continue; }
    const inv = p.match(/\b(INV[-_ ]?[\w\d]+)\b/i);
    if (inv && !invoice) { invoice = inv[1].toUpperCase(); continue; }
    const dd = parseDue(p, now);
    if (dd) { due = dd; continue; }
    if (/^(pending|બાકી|ઉધાર|unpaid)/i.test(p)) { status = 'pending'; continue; }
    if (/^(paid|ચૂકવાયું|ચૂકવાઈ ગયું|done|verified)/i.test(p)) { status = 'verified'; continue; }
    if (/payable|આપવાના|દેવું/i.test(p)) { direction = 'payable'; continue; }
    if (!party) party = p;
  }
  if (!party && amount == null) return null;
  return {
    kind: 'payment',
    title: `${party || 'પેમેન્ટ'}${invoice ? ' · ' + invoice : ''}`,
    amount, category: null, counterparty: party, person: party, due_at: due,
    status, meta: { invoice, direction }
  };
}

export function isOverdue(c, now = new Date()) {
  if (!c || !c.due_at) return false;
  if (c.status === 'done' || c.status === 'verified') return false;
  const t = new Date(c.due_at).getTime();
  return Number.isFinite(t) && t < now.getTime();
}

export function summarize(list, now = new Date()) {
  const arr = Array.isArray(list) ? list : [];
  const isDone = (c) => c.status === 'done' || c.status === 'verified';
  const todayKey = dateKey(now);
  return {
    total: arr.length,
    pending: arr.filter((c) => !isDone(c)).length,
    done: arr.filter(isDone).length,
    overdue: arr.filter((c) => isOverdue(c, now)).length,
    today: arr.filter((c) => c.due_at && dateKey(new Date(c.due_at)) === todayKey).length,
    amount: sumAmounts(arr)
  };
}

export function draftFollowup(payment, lang = 'gu') {
  const name = payment.counterparty || payment.person || '';
  const amount = Number(payment.amount) || 0;
  const inv = payment.meta && payment.meta.invoice ? payment.meta.invoice : '';
  const due = payment.due_at ? new Date(payment.due_at) : null;
  const dueStr = due ? due.toLocaleDateString(localeFor(lang), { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  const amt = '₹' + amount.toLocaleString('en-IN');
  if (lang === 'en') {
    return `Hello${name ? ' ' + name : ''},\n\nInvoice ${inv ? inv + ' for ' : ''}${amt} is pending${dueStr ? ' and was due on ' + dueStr : ''}. Kindly arrange the payment at the earliest.\n\nThank you.`;
  }
  if (lang === 'hi') {
    return `नमस्ते${name ? ' ' + name : ''},\n\n${inv ? 'बिल ' + inv + ' — ' : ''}${amt} का भुगतान${dueStr ? ' ' + dueStr + ' तक ' : ' '}बाकी है। कृपया जल्द भुगतान कर दें।\n\nधन्यवाद।`;
  }
  return `નમસ્તે${name ? ' ' + name : ''},\n\n${inv ? 'બિલ ' + inv + ' — ' : ''}${amt}${dueStr ? ' — ' + dueStr + ' સુધીમાં' : ''} ચૂકવવાના બાકી છે. કૃપા કરીને ચુકવણી કરી આપશો.\n\nઆભાર.`;
}

export function toInsert(item, ctx = {}) {
  return {
    workspace_id: ctx.workspace_id || null,
    kind: KINDS.includes(item.kind) ? item.kind : 'task',
    title: String(item.title || '').trim().slice(0, 200) || '—',
    amount: item.amount == null ? null : Number(item.amount),
    category: item.category || null,
    counterparty: item.counterparty || item.person || null,
    due_at: item.due_at || null,
    assigned_to: item.assigned_to || null,
    status: item.status || (item.kind === 'expense' ? 'confirmed' : 'pending'),
    source: ctx.source || 'text',
    meta: item.meta && typeof item.meta === 'object' ? item.meta : {},
    created_by: ctx.created_by || null
  };
}
