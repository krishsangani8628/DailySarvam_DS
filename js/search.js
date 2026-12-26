/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
/**
 * DailySarvam — global search (pure logic, no DOM / no network / no deps).
 *
 * One keyword search over the workspace's own rows. Ten Indian languages +
 * English are covered by keeping Unicode combining marks (Indic matras) inside
 * tokens: /[\p{L}\p{M}\p{N}]+/gu.
 *
 * Public API
 *   tokenise(text)                       -> string[]
 *   scoreItem(item, tokens)              -> number
 *   searchAll(docs, query, limit = 20)   -> [{ kind, id, title, subtitle, href, score }]
 *
 * docs = { commitments, serviceRequests, vendors, memory, sessions }
 * Field weights: title / name (primary) 3, secondary 2, everything else 1.
 */

/** Letters + combining marks (Indic matras) + digits. Keeps a mark glued to its letter. */
export const TOKEN_RE = /[\p{L}\p{M}\p{N}]+/gu;

/** Query tokens shorter than this are ignored ("a" alone is not a search). */
export const MIN_TOKEN_LENGTH = 2;

/** Default maximum number of results returned by searchAll. */
export const DEFAULT_LIMIT = 20;

/** Longest subtitle we hand back (memory text, learning feedback). */
const SUBTITLE_MAX = 80;

/** Fields that name an item — weight 3. */
const PRIMARY_FIELDS = new Set(['title', 'name', 'lesson_id', 'key']);

/** Secondary, descriptive fields — weight 2. */
const SECONDARY_FIELDS = new Set([
  'counterparty',
  'description',
  'service_types',
  'text_value',
  'feedback',
]);

/** Bookkeeping columns that must never be matched (ids, timestamps, blobs). */
const IGNORED_FIELDS = new Set([
  'id',
  'workspace_id',
  'user_id',
  'created_by',
  'assigned_to',
  'created_at',
  'updated_at',
  'due_at',
  'meta',
  'value',
]);

// ------------------------------------------------------------------ tokenise

/**
 * Split text into lowercase, NFC-normalised word tokens.
 * Combining marks stay attached to their base letter, so 'કાલે' is one token.
 *
 * @param {unknown} text
 * @returns {string[]}
 */
export function tokenise(text) {
  if (text === null || text === undefined) return [];
  return String(text).normalize('NFC').toLowerCase().match(TOKEN_RE) || [];
}

// ------------------------------------------------------------------ scoring

/**
 * Weight of a single field name.
 * @param {string} field
 * @returns {number}
 */
export function fieldWeight(field) {
  if (PRIMARY_FIELDS.has(field)) return 3;
  if (SECONDARY_FIELDS.has(field)) return 2;
  return 1;
}

/**
 * Flatten one field value to text. Arrays (e.g. service_types) are joined with
 * spaces, numbers are stringified, objects/blobs are not indexed.
 *
 * @param {unknown} value
 * @returns {string}
 */
function fieldText(value) {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(fieldText).filter(Boolean).join(' ');
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (typeof value === 'boolean') return '';
  if (typeof value === 'object') return '';
  return String(value);
}

/**
 * Score one row against a list of query tokens.
 *
 * For each query token we take the highest-weight field that matches by
 * `startsWith`, then sum over tokens — so a row matching 2 of 3 terms still
 * ranks, and a title hit always beats the same term in a category field.
 * No stemming, no fuzzy distance.
 *
 * @param {object} item     a row from any of the five sources
 * @param {string[]|string} tokens query tokens (or a raw query string)
 * @returns {number}
 */
export function scoreItem(item, tokens) {
  if (!item || typeof item !== 'object') return 0;
  const terms = Array.isArray(tokens) ? tokens : tokenise(tokens);
  if (terms.length === 0) return 0;

  // Tokenise each searchable field once.
  const fields = [];
  for (const [name, raw] of Object.entries(item)) {
    if (IGNORED_FIELDS.has(name)) continue;
    const text = fieldText(raw);
    if (!text) continue;
    const fieldTokens = tokenise(text);
    if (fieldTokens.length === 0) continue;
    fields.push({ weight: fieldWeight(name), tokens: fieldTokens });
  }
  if (fields.length === 0) return 0;

  let total = 0;
  for (const term of terms) {
    let best = 0;
    for (const field of fields) {
      if (field.weight <= best) continue; // a heavier field already matched
      if (field.tokens.some((t) => t.startsWith(term))) best = field.weight;
    }
    total += best;
  }
  return total;
}

// ------------------------------------------------------------------ shaping

/** Cut a string to n characters (code-point safe), with an ellipsis. */
function cut(text, n = SUBTITLE_MAX) {
  const chars = Array.from(String(text ?? ''));
  return chars.length <= n ? chars.join('') : chars.slice(0, n - 1).join('') + '…';
}

/** Join the non-empty parts of a subtitle with ' · '. */
function joinParts(parts) {
  return parts
    .map((p) => (p === null || p === undefined ? '' : String(p).trim()))
    .filter(Boolean)
    .join(' · ');
}

function pageHref(page, id) {
  return `${page}?open=${encodeURIComponent(String(id ?? ''))}`;
}

/** Kinds, in tie-break order, with their docs key, href target and shape. */
const SOURCES = [
  {
    kind: 'commitment',
    keys: ['commitments'],
    toResult(item) {
      const id = item.id;
      // expense / payment kinds live on the money page, everything else on the dashboard
      const page = item.kind === 'expense' || item.kind === 'payment' ? 'money.html' : 'dashboard.html';
      return {
        id,
        title: item.title ?? item.counterparty ?? '',
        subtitle: joinParts([item.counterparty, item.status]),
        href: pageHref(page, id),
      };
    },
  },
  {
    kind: 'service',
    keys: ['serviceRequests', 'service_requests'],
    toResult(item) {
      const id = item.id;
      return {
        id,
        title: item.title ?? item.service_type ?? '',
        subtitle: joinParts([item.locality]),
        href: pageHref('service.html', id),
      };
    },
  },
  {
    kind: 'vendor',
    keys: ['vendors'],
    toResult(item) {
      const id = item.id;
      const types = Array.isArray(item.service_types) ? item.service_types.join(', ') : item.service_types;
      return {
        id,
        title: item.name ?? '',
        subtitle: joinParts([item.locality, types]),
        href: pageHref('service.html', id),
      };
    },
  },
  {
    kind: 'memory',
    keys: ['memory', 'memoryItems', 'memory_items'],
    toResult(item) {
      const id = item.id;
      return {
        id,
        title: item.key ?? cut(item.text_value),
        subtitle: cut(item.text_value ?? ''),
        href: pageHref('more.html', id),
      };
    },
  },
  {
    kind: 'learning',
    keys: ['sessions', 'learning', 'learningSessions', 'learning_sessions'],
    toResult(item) {
      const id = item.id;
      return {
        id,
        title: item.lesson_id ?? '',
        subtitle: cut(item.feedback ?? item.lesson_id ?? ''),
        href: pageHref('learn.html', id),
      };
    },
  },
];

// ------------------------------------------------------------------ search

/** Rows for one source, tolerating a missing/!array value. */
function rowsOf(docs, keys) {
  for (const key of keys) {
    const value = docs ? docs[key] : undefined;
    if (Array.isArray(value)) return value;
  }
  return [];
}

/** Sortable recency: updated_at, else created_at, else 0. */
function recency(item) {
  const raw = item.updated_at || item.created_at || '';
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * Search every source for `query`.
 *
 * @param {object} docs  { commitments, serviceRequests, vendors, memory, sessions }
 * @param {string} query raw user query
 * @param {number} [limit=20]
 * @returns {{kind:string, id:string, title:string, subtitle:string, href:string, score:number}[]}
 */
export function searchAll(docs, query, limit = DEFAULT_LIMIT) {
  const terms = tokenise(query).filter((t) => t.length >= MIN_TOKEN_LENGTH);
  if (terms.length === 0) return [];

  const max = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : DEFAULT_LIMIT;
  if (max === 0) return [];

  const hits = [];
  SOURCES.forEach((source, kindOrder) => {
    const rows = rowsOf(docs, source.keys);
    rows.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const score = scoreItem(item, terms);
      if (score <= 0) return;
      const shaped = source.toResult(item);
      hits.push({
        kind: source.kind,
        id: shaped.id,
        title: shaped.title,
        subtitle: shaped.subtitle,
        href: shaped.href,
        score,
        _kindOrder: kindOrder,
        _recency: recency(item),
      });
    });
  });

  // score desc → kind order → newest first → id asc (stable, deterministic)
  hits.sort(
    (a, b) =>
      b.score - a.score ||
      a._kindOrder - b._kindOrder ||
      b._recency - a._recency ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );

  return hits.slice(0, max).map(({ _kindOrder, _recency, ...rest }) => rest);
}

export default { TOKEN_RE, tokenise, scoreItem, fieldWeight, searchAll };
