/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — deep user memory + personalized questions (pure logic, no DOM).
// Memory categories follow the product spec: profile, preference, household,
// business, commitment, conversation, learning. One row per fact in memory_items.

export const MEMORY_KINDS = ['profile', 'preference', 'household', 'business', 'commitment', 'conversation', 'learning'];

const NAME_RE = /(?:મારું નામ|मेरा नाम|my name is)\s+([\p{L}\p{M}][\p{L}\p{M}\s.'-]{0,40}?)(?:\s+(?:છે|छ|है)|[.,!।]|$)/iu;
const LIKE_GU_RE = /(?:મને|मुझे)\s+(\S+(?:\s\S+){0,3}?)\s+(?:ગમે છે|ગમે|पसंद है|पसंद)/u;
const LIKE_EN_RE = /\bi\s+(?:like|love)\s+(.+)$/iu;
// The shop label must be the actual name: an optional "name is" marker, then a label that
// ends at a copula or punctuation — never the rest of the predicate.
const SHOP_RE = /(?:મારી|મારો|મારું|मेरी|मेरा|my)\s+(દુકાન|ધંધો|દવાખાનું|પાર્લર|shop|store|business|studio)\s*(?:નું\s+નામ|का\s+नाम|named|name\s+is)?\s*(?:is|છે|है)?\s*[:=]?\s*([\p{L}\p{M}][\p{L}\p{M}\d\s&.'-]{0,40}?)(?=\s*(?:છે|છ|है)|[.,!।]|$)/iu;
const NEG_RE = /(?<![\p{L}\p{M}])(?:not|no|never|isn't|wasn't|doesn't|don't|didn't)(?![\p{L}\p{M}])|નથી|नहीं|नही/iu;
// Indic family words stay suffix-tolerant ("મમ્મીની" must match); Latin needs word boundaries
// so "reason"/"season" are not a son.
const FAMILY_WORDS = /(મમ્મી|પપ્પા|દાદા|દાદી|ભાઈ|બહેન|પત્ની|પતિ|દીકરો|દીકરી|मम्मी|पापा|भाई|बहन|पत्नी|पति)/u;
const FAMILY_EN_RE = /(?<![\p{L}\p{M}])(mom|dad|wife|husband|son|daughter)(?![\p{L}\p{M}])/iu;
const QUESTION_RE = /[?？]/u;
const INTERROGATIVE_START_RE = /^\s*(?:do|did|does|can|could|would|will|are|is|was|were|what|when|where|who|which|how|why)\b/iu;
const REMIND_RE = /(યાદ કરાવ|યાદ રાખ|remember|याद रख|रिमाइंड)/iu;
const LEARN_RE = /(શીખવું છે|શીખવા છે|want to learn|सीखना चाहता)/iu;

function clean(s) {
  return String(s || '').replace(/\s+/g, ' ').trim().replace(/[.,!।]+$/, '');
}

// Rule-based extraction from one confirmed sentence. Returns [] when nothing is a memory fact.
export function extractMemory(text) {
  const s = String(text || '');
  const out = [];
  if (!s.trim()) return out;
  // A question is never a memory fact — never turn "Do you remember…?" into a commitment.
  if (QUESTION_RE.test(s) || INTERROGATIVE_START_RE.test(s)) return out;

  const name = s.match(NAME_RE);
  if (name) out.push({ kind: 'profile', key: 'name', text_value: clean(name[1]), confidence: 0.9 });

  const like = s.match(LIKE_GU_RE) || s.match(LIKE_EN_RE);
  if (like) out.push({ kind: 'preference', key: 'likes', text_value: clean(like[1]), confidence: 0.8 });

  const shop = s.match(SHOP_RE);
  if (shop) {
    const label = clean(shop[2] || '').replace(/\s+(?:છે|છ|है|hai)$/i, '').trim();
    if (label && !NEG_RE.test(label) && label.split(/\s+/).filter(Boolean).length <= 4) {
      out.push({ kind: 'business', key: 'business_name', text_value: label, confidence: 0.85 });
    }
  }

  // One household key per person, so one family member never overwrites another.
  const persons = new Set();
  for (const re of [FAMILY_WORDS, FAMILY_EN_RE]) {
    for (const m of s.matchAll(new RegExp(re.source, `${re.flags}g`))) if (m[1]) persons.add(m[1]);
  }
  for (const person of persons) {
    out.push({ kind: 'household', key: `household:person:${person.toLowerCase()}`, text_value: person, confidence: 0.6 });
  }

  if (REMIND_RE.test(s)) out.push({ kind: 'commitment', key: 'reminder', text_value: clean(s).slice(0, 120), confidence: 0.5 });

  if (LEARN_RE.test(s)) out.push({ kind: 'learning', key: 'goal', text_value: clean(s).slice(0, 120), confidence: 0.7 });

  return out;
}

// Merge new facts into the existing list (same kind + key = same fact, newest wins).
export function mergeMemory(existing, incoming) {
  const map = new Map();
  for (const m of existing || []) map.set(`${m.kind}::${m.key}`, { ...m });
  for (const m of incoming || []) {
    const k = `${m.kind}::${m.key}`;
    const old = map.get(k);
    map.set(k, { ...old, ...m, confidence: Math.max(Number(old && old.confidence) || 0, Number(m.confidence) || 0) });
  }
  return [...map.values()];
}

function tokens(s) {
  return String(s || '').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w.length > 2);
}

// Retrieval: keyword overlap + kind priority + recency. Returns the best matches first.
export function rankMemory(items, query, now = new Date()) {
  const q = new Set(tokens(query));
  const scored = (items || []).map((m) => {
    const words = tokens(`${m.text_value || ''} ${m.key || ''} ${m.kind || ''}`);
    const overlap = words.filter((w) => q.has(w)).length;
    const ageDays = Math.max(0, (now.getTime() - new Date(m.updated_at || m.created_at || now).getTime()) / 86400000);
    const recency = 1 / (1 + ageDays / 30);
    const score = overlap * 2 + recency + (Number(m.confidence) || 0) * 0.5;
    return { ...m, score: Math.round(score * 100) / 100 };
  });
  return scored.sort((a, b) => b.score - a.score);
}

// Personalized questions: only ask what is actually missing — never re-ask a fact already in memory.
export function buildPersonalizedQuestions(request, memory) {
  const known = new Set((memory || []).map((m) => `${m.kind}::${m.key}`));
  const questions = [];
  if (!request || !request.service_type) return questions;

  if (request.budget_max_inr == null || Number(request.budget_max_inr) <= 0) {
    questions.push({ field: 'budget_max_inr', key: 'q_budget_max', reason: 'budget cap is a hard limit' });
  }
  if (request.min_experience_years == null) {
    questions.push({ field: 'min_experience_years', key: 'q_min_experience', reason: 'experience gate' });
  }
  if (!request.window_start && !request.window_end) {
    questions.push({ field: 'window_start', key: 'q_time_window', reason: 'call window' });
  }
  if (!request.locality && !known.has('profile::locality')) {
    questions.push({ field: 'locality', key: 'q_locality', reason: 'search area' });
  }
  return questions.slice(0, 2);
}

export function memorySummary(items) {
  const list = items || [];
  const byKind = {};
  for (const m of list) byKind[m.kind] = (byKind[m.kind] || 0) + 1;
  return { total: list.length, byKind };
}

/* ------------------------------------------------------------------ semantic retrieval (EmbeddingGemma 2) */

export function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || !a.length) return 0;
  let dot = 0; let na = 0; let nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

// items: [{ ...memory, vector }] · queryVector from sarvam.embed([query])[0]
export function rankByEmbedding(items, queryVector) {
  return (items || [])
    .map((m) => ({ ...m, score: Math.round(cosineSimilarity(m.vector || [], queryVector) * 1000) / 1000 }))
    .sort((a, b) => b.score - a.score);
}
