/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — issue understanding.
//
// Two paths, same shape:
//   1. Sarvam 105B through the proxy (action: issue_extract) — understands free
//      speech in Gujarati, Hindi, English or code-mixed, and returns strict JSON.
//   2. A local rule-based extraction (this file) used when the AI call fails,
//      the quota is spent, the user is offline or no account is signed in.
//
// Nothing here executes an action. The model's output is a SUGGESTION: every
// field is shown to the user for correction before it is saved.

import * as sarvam from './sarvam.js';
import {
  CATEGORY_IDS, URGENCY, domainOf, round2, draftFollowupLocal
} from './issue-engine.js';

/* ------------------------------------------------------------------ category keywords */

// Deliberately broad: everyday spoken Gujarati / Hindi / English words, not a
// product taxonomy. First match wins; 'other' stays the fallback.
export const CATEGORY_KEYWORDS = [
  ['plumbing', ['પ્લમ્બર', 'નળ', 'પાણી લીક', 'લીક', 'પાઇપ', 'ડ્રેનેજ', 'ગટર ચોક', 'ટોઇલેટ', 'બાથરૂમ', 'plumber', 'tap', 'leak', 'pipe', 'drain', 'toilet', 'bathroom', 'नल', 'पाइप', 'लीक', 'प्लंबर']],
  ['electrical', ['ઇલેક્ટ્રિશિયન', 'વાયર', 'સ્વિચ', 'લાઇટ', 'બલ્બ', 'શોર્ટ સર્કિટ', 'ફ્યુઝ', 'electrician', 'wiring', 'switch', 'light', 'bulb', 'short circuit', 'fuse', 'बिजली', 'स्विच', 'इलेक्ट्रिशियन']],
  ['appliance', ['એસી', 'એસી', 'ફ્રિજ', 'રેફ્રિજરેટર', 'વોશિંગ મશીન', 'રો', 'વોટર પ્યુરિફાયર', 'ગીઝર', 'મિક્સર', 'ઓવન', 'એપ્લાયન્સ', 'ac', 'air conditioner', 'fridge', 'refrigerator', 'washing machine', 'ro ', 'purifier', 'geyser', 'microwave', 'appliance', 'एसी', 'फ्रिज', 'वॉशिंग मशीन', 'गीजर']],
  ['water_supply', ['પાણી નથી આવતું', 'પાણી આવતું નથી', 'પાણીની સપ્લાય', 'પાણી બંધ', 'ટેન્કી', 'વોટર સપ્લાય', 'પાણી ઓછું', 'water supply', 'no water', 'water cut', 'tanker', 'पानी नहीं', 'पानी की सप्लाई']],
  ['tanker', ['ટેન્કર', 'ટાંકી', 'tanker', 'टैंकर', 'टंकी']],
  ['lift', ['લિફ્ટ', 'એલિવેટર', 'lift', 'elevator', 'लिफ्ट']],
  ['garbage', ['કચરો', 'કચરાપેટી', 'ગંદકી', 'સફાઈ', 'garbage', 'trash', 'sweeper', 'cleaning', 'कचरा', 'सफाई']],
  ['society_complaint', ['સોસાયટી', 'મેનેજમેન્ટ', 'કમિટી', 'ફ્લેટ', 'બિલ્ડિંગ', 'સેક્રેટરી', 'society', 'committee', 'management', 'apartment', 'building', 'सोसायटी', 'कमेटी']],
  ['household_help', ['બાઈ', 'મેડ', 'કામવાળી', 'ધોબી', 'કૂક', 'હેલ્પર', 'મેઈડ', 'cook', 'maid', 'helper', 'housekeeping', 'बाई', 'कामवाली']],
  ['supplier_delay', ['સપ્લાયર', 'ડિલિવરી', 'માલ', 'ઓર્ડર', 'સામાન આવ્યો નથી', 'સપ્લાય', 'supplier', 'delivery', 'stock', 'goods', 'shipment', 'सप्लायर', 'डिलीवरी', 'माल']],
  ['customer_payment', ['પેમેન્ટ', 'બાકી', 'ઉધાર', 'રૂપિયા આપવાના', 'ચૂકવવાના', 'ઇન્વોઇસ', 'બિલ બાકી', 'payment', 'pending amount', 'due', 'outstanding', 'invoice', 'udhar', 'भुगतान', 'बकाया', 'उधार']],
  ['customer_complaint', ['ગ્રાહક', 'કસ્ટમર', 'ફરિયાદ', 'શિકાયત', 'customer', 'client', 'complaint', 'ग्राहक', 'शिकायत']],
  ['delivery', ['કુરિયર', 'પાર્સલ', 'પેકેટ', 'ડિલિવરી', 'courier', 'parcel', 'package', 'delivery', 'कुरियर', 'पार्सल']],
  ['billing', ['બિલ ખોટું', 'વધારે બિલ', 'બિલમાં', 'ચાર્જ', 'bill', 'invoice wrong', 'overcharge', 'billing', 'बिल', 'चार्ज']],
  ['utility_bill', ['વીજળી બિલ', 'લાઇટ બિલ', 'પાણી બિલ', 'ગેસ બિલ', 'બ્રોડબેન્ડ', 'electricity bill', 'water bill', 'gas bill', 'broadband', 'बिजली बिल']],
  ['rent', ['ભાડું', 'ભાડુ', 'મકાનમાલિક', 'ડિપોઝિટ', 'rent', 'landlord', 'deposit', 'किराया', 'मकान मालिक']],
  ['document', ['દસ્તાવેજ', 'સર્ટિફિકેટ', 'આધાર', 'પાન', 'ડોક્યુમેન્ટ', 'ફાઇલ', 'અરજી', 'document', 'certificate', 'aadhaar', 'pan card', 'form', 'application', 'दस्तावेज', 'सर्टिफिकेट']],
  ['appointment', ['એપોઇન્ટમેન્ટ', 'મુલાકાત', 'ડૉક્ટરની', 'તારીખ', 'appointment', 'meeting', 'doctor', 'slot', 'अपॉइंटमेंट']],
  ['home_repair', ['રિપેર', 'બનાવવું', 'તૂટ્યું', 'બારી', 'દરવાજો', 'છત', 'પેઇન્ટ', 'ફર્નિચર', 'repair', 'broken', 'door', 'window', 'ceiling', 'paint', 'carpenter', 'shelf', 'मरम्मत', 'टूटा', 'दरवाजा']]
];

export function detectCategory(text) {
  const s = String(text || '').toLowerCase();
  for (const [id, words] of CATEGORY_KEYWORDS) {
    for (const w of words) if (s.includes(w)) return id;
  }
  return 'other';
}

/* ------------------------------------------------------------------ amounts, dates, urgency */

const NUM = String.raw`\d[\d,]*(?:\.\d+)?`;

// A bare number followed by a count/date word is not money: "3 દિવસથી", "28 ડિસેમ્બરે".
const GU_SUFFIX = String.raw`(?:થી|માં|મા|ના|ની|ને|એ|સુધી|ે|ો|ી)?`;
const UNIT_AFTER = new RegExp(String.raw`^\s*(?:દિવસ|દિ|વાર|વખત|મહિનો|મહિના|માસ|વર્ષ|કલાક|મિનિટ|days?|weeks?|months?|years?|hours?|minutes?|times?)` + GU_SUFFIX + String.raw`(?![઀-૿a-zA-Z])`, 'i');
const MONTH_AFTER = new RegExp(String.raw`^\s*(?:જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઓગસ્ટ|સપ્ટેમ્બર|ઓક્ટોબર|નવેમ્બર|ડિસેમ્બર|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)` + GU_SUFFIX + String.raw`(?![઀-૿a-zA-Z])`, 'i');

export function parseAmounts(text) {
  const s = String(text || '');
  const out = [];
  const re = new RegExp(`(?:₹|rs\\.?|rupees?|રૂ\\.?|રૂપિયા|रुपये|रु\\.?)?\\s*(${NUM})`, 'gi');
  let m;
  while ((m = re.exec(s)) !== null) {
    const raw = m[1].replace(/,/g, '');
    const v = Number(raw);
    if (!Number.isFinite(v) || v <= 0) continue;
    // skip a bare year-like or time-like token (e.g. 10 વાગ્યે, 2026)
    const after = s.slice(m.index + m[0].length, m.index + m[0].length + 16);
    if (/^\s*(વાગ્ય|વાગ|baje|बजे|am|pm|o'?clock)/i.test(after)) continue;
    // only a currency-marked number is an amount; a bare number in a count/date is not
    const marked = /₹|rs\.?|rupee|રૂ|रु/i.test(m[0]);
    if (!marked && (UNIT_AFTER.test(after) || MONTH_AFTER.test(after))) continue;
    if (!marked && v >= 1900 && v <= 2100 && Number.isInteger(v)) continue;
    out.push(v);
  }
  return [...new Set(out)];
}

const DAY = 24 * 60 * 60 * 1000;

export function detectDue(text, now = new Date()) {
  const s = String(text || '').toLowerCase();
  const base = new Date(now);
  let dayOffset = null;
  if (/પરમ\s*દિવસ|day after tomorrow|परसों/.test(s)) dayOffset = 2;
  else if (/કાલે|tomorrow|कल\b|आने वाले/.test(s)) dayOffset = 1;
  else if (/આજે|today|आज/.test(s)) dayOffset = 0;
  if (dayOffset === null) return null;

  let hour = 10;
  const t = s.match(/(\d{1,2})(?::(\d{2}))?\s*(વાગ્ય|વાગ|baje|बजे|am|pm|o'?clock)/);
  if (t) {
    hour = Number(t[1]);
    if (/pm/i.test(t[3]) && hour < 12) hour += 12;
    if (/am/i.test(t[3]) && hour === 12) hour = 0;
  } else if (/સવારે|morning|सुबह/.test(s)) hour = 9;
  else if (/બપોરે|afternoon|दोपहर/.test(s)) hour = 13;
  else if (/સાંજે|evening|शाम/.test(s)) hour = 18;
  else if (/રાત્રે|night|रात/.test(s)) hour = 20;

  const d = new Date(base.getTime() + dayOffset * DAY);
  d.setHours(hour, t && t[2] ? Number(t[2]) : 0, 0, 0);
  return d.toISOString();
}

export function detectUrgency(text) {
  const s = String(text || '').toLowerCase();
  if (/તાત્કાલિક|તરત|અર્જન્ટ|emergency|immediately|urgent|तुरंत|तात्कालिक/.test(s)) return 'urgent';
  if (/જલદી|છેતરપિંડી|asap|soon|जल्दी/.test(s)) return 'high';
  if (/થોડા દિવસ|no hurry|परेशानी नहीं/.test(s)) return 'low';
  return 'normal';
}

const PARTY_WORDS = [
  ['ટેકનિશિયન', 'technician'], ['પ્લમ્બર', 'plumber'], ['ઇલેક્ટ્રિશિયન', 'electrician'], ['મિકેનિક', 'mechanic'],
  ['સપ્લાયર', 'supplier'], ['દુકાનદાર', 'shopkeeper'], ['કસ્ટમર', 'customer'], ['ગ્રાહક', 'customer'],
  ['મેનેજર', 'society manager'], ['સેક્રેટરી', 'society secretary'], ['મકાનમાલિક', 'landlord'],
  ['બાઈ', 'house help'], ['કુરિયર', 'courier'], ['એજન્ટ', 'agent'], ['ડૉક્ટર', 'doctor'], ['ડોક્ટર', 'doctor'],
  ['technician', 'technician'], ['plumber', 'plumber'], ['electrician', 'electrician'], ['supplier', 'supplier'],
  ['customer', 'customer'], ['manager', 'society manager'], ['secretary', 'society secretary'],
  ['landlord', 'landlord'], ['courier', 'courier'], ['doctor', 'doctor'], ['vendor', 'vendor']
];

export function detectParty(text) {
  const s = String(text || '').toLowerCase();
  for (const [word, role] of PARTY_WORDS) {
    if (s.includes(word)) return role;
  }
  return null;
}

const PROMISE_RE = /(કહ્યું\s*હતું|કહ્યું|આવવાન(?:ો|ું)\s*હત(?:ો|ું)|આવશે|આવીશ|આપશે|આપીશ|ચૂકવશે|કરશે|થશે|promised|said (?:he|she|they) would|will come|will pay|will deliver|by tomorrow|કાલે\s*આવ|कहेगा|आएगा|देगा|करेगा)/i;

export function detectCommitment(text, now = new Date()) {
  const s = String(text || '');
  if (!PROMISE_RE.test(s)) return null;
  const who = detectParty(s) || null;
  const due = detectDue(s, now);
  return { madeBy: who, promise: s.trim().slice(0, 300), dueAt: due, evidence: null };
}

/* ------------------------------------------------------------------ local extraction */

// The same shape the 105B returns, so the UI does not care which path produced it.
export function localIssueExtraction(text, now = new Date()) {
  const clean = String(text || '').trim().slice(0, 4000);
  const amounts = parseAmounts(clean);
  const category = detectCategory(clean);
  const party = detectParty(clean);
  const due = detectDue(clean, now);
  const commitment = detectCommitment(clean, now);
  const urgency = detectUrgency(clean);

  const title = clean.replace(/\s+/g, ' ').slice(0, 90) || '';

  // two amounts usually mean "first quote, then a different quote"
  const costRows = amounts.length >= 2
    ? [{ kind: 'quote', amount: round2(amounts[0]), note: null },
      { kind: 'revised_quote', amount: round2(amounts[1]), note: null }]
    : amounts.length === 1
      ? [{ kind: 'quote', amount: round2(amounts[0]), note: null }]
      : [];

  return {
    category,
    title,
    description: clean,
    urgency,
    location: null,
    responsibleParty: party,
    nextAction: null,
    nextActionDue: due,
    followUpAt: due,
    parties: party ? [{ name: party, role: party, phone: null }] : [],
    amounts: costRows,
    commitments: commitment ? [commitment] : [],
    questions: [],
    missing: [],
    confidence: 0.35,
    via: 'local'
  };
}

/* ------------------------------------------------------------------ AI output validation */

const str = (v, max = 300) => (v === null || v === undefined ? null : String(v).trim().slice(0, max) || null);

function isoOrNull(v) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// Server-side validation on the browser side too: a model reply is data, never
// an instruction, and a malformed field is dropped instead of trusted.
export function parseIssueExtraction(raw) {
  let obj = raw;
  if (typeof raw === 'string') {
    const s = raw.trim().replace(/^```(?:json)?/i, '').replace(/```\s*$/, '').trim();
    const a = s.indexOf('{'); const b = s.lastIndexOf('}');
    try { obj = JSON.parse(a !== -1 && b > a ? s.slice(a, b + 1) : s); } catch { obj = {}; }
  }
  if (!obj || typeof obj !== 'object') obj = {};

  const category = CATEGORY_IDS.includes(obj.category) ? obj.category : 'other';
  const amounts = Array.isArray(obj.amounts) ? obj.amounts.filter((a) => a && Number.isFinite(Number(a.amount)) && Number(a.amount) >= 0)
    .slice(0, 10).map((a) => ({
      kind: ['quote', 'revised_quote', 'approved', 'invoice', 'payment', 'refund'].includes(a.kind) ? a.kind : 'quote',
      amount: round2(a.amount),
      note: str(a.note, 200)
    })) : [];
  const commitments = Array.isArray(obj.commitments) ? obj.commitments.filter((c) => c && c.promise)
    .slice(0, 8).map((c) => ({
      madeBy: str(c.madeBy || c.made_by || c.who, 120),
      promise: str(c.promise, 400),
      dueAt: isoOrNull(c.dueAt || c.due_at || c.due),
      evidence: str(c.evidence, 300)
    })) : [];
  const parties = Array.isArray(obj.parties) ? obj.parties.filter((p) => p && p.name).slice(0, 8).map((p) => ({
    name: str(p.name, 120), role: str(p.role, 60), phone: str(p.phone, 30)
  })) : [];

  return {
    category,
    title: str(obj.title, 200) || '',
    description: str(obj.description, 2000) || '',
    urgency: URGENCY.includes(obj.urgency) ? obj.urgency : 'normal',
    location: str(obj.location, 200),
    responsibleParty: str(obj.responsibleParty || obj.responsible_party, 160),
    nextAction: str(obj.nextAction || obj.next_action, 400),
    nextActionDue: isoOrNull(obj.nextActionDue || obj.next_action_due),
    followUpAt: isoOrNull(obj.followUpAt || obj.follow_up_at),
    parties,
    amounts,
    commitments,
    questions: Array.isArray(obj.questions) ? obj.questions.map((q) => str(q, 200)).filter(Boolean).slice(0, 5) : [],
    missing: Array.isArray(obj.missing) ? obj.missing.map((m) => str(m, 40)).filter(Boolean).slice(0, 6) : [],
    confidence: Number.isFinite(Number(obj.confidence)) ? Math.max(0, Math.min(1, Number(obj.confidence))) : 0.5,
    via: 'sarvam'
  };
}

/* ------------------------------------------------------------------ public entry points */

export async function extractIssue(text, lang) {
  const clean = String(text || '').trim();
  if (!clean) return { extraction: localIssueExtraction(''), via: 'local', degraded: true };
  try {
    if (await sarvam.proxyReady()) {
      const res = await sarvam.issueExtract(clean, lang);
      const parsed = parseIssueExtraction(res && res.extraction !== undefined ? res.extraction : res);
      if (parsed.title || parsed.category !== 'other') return { extraction: parsed, via: 'sarvam', degraded: false };
    }
  } catch { /* quota, offline, no auth → the local rules below */ }
  return { extraction: localIssueExtraction(clean, new Date()), via: 'local', degraded: true };
}

// A follow-up message the user can copy and send themselves. Nothing is sent
// from DailySarvam — the draft is prepared, the user decides.
export async function draftFollowup(issue, commitment, tone, lang) {
  try {
    if (await sarvam.proxyReady()) {
      const res = await sarvam.issueFollowup(issue, commitment, tone, lang);
      const text = String((res && res.draft) || '').trim();
      if (text) return { text, via: 'sarvam' };
    }
  } catch { /* fall through to the local template */ }
  return { text: draftFollowupLocal(issue, commitment, tone, lang), via: 'local' };
}

// Which i18n key suggests the next action for this kind of problem.
export function suggestionKeyFor(category) {
  const d = domainOf(category);
  if (d === 'home') return 'na_home';
  if (d === 'society') return 'na_society';
  if (d === 'business') return 'na_business';
  return 'na_other';
}

// The few fields that turn a sentence into a record the engine can track.
export function clarificationKeys(extraction) {
  const out = [];
  if (!extraction.responsibleParty) out.push('responsibleParty');
  if (!extraction.nextAction) out.push('nextAction');
  if (!extraction.followUpAt && !extraction.nextActionDue) out.push('followUpAt');
  if (['home', 'society'].includes(domainOf(extraction.category)) && !extraction.location) out.push('location');
  return out;
}
