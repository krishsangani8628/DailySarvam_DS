import test from 'node:test';
import assert from 'node:assert/strict';

import { tokenise, scoreItem, searchAll, fieldWeight, TOKEN_RE } from '../js/search.js';

// ------------------------------------------------------------------ fixtures

const docs = {
  commitments: [
    {
      id: 'c-plumber',
      kind: 'expense',
      title: 'Plumber ને ફોન કરવો',
      counterparty: 'રમેશભાઈ',
      category: 'ઘર',
      status: 'pending',
      amount: 1500,
      created_at: '2026-01-05T10:00:00Z',
    },
    {
      id: 'c-title-hit',
      kind: 'task',
      title: 'Plumber visit',
      counterparty: 'Suresh',
      category: 'home',
      status: 'done',
      created_at: '2026-01-02T10:00:00Z',
    },
    {
      id: 'c-category-hit',
      kind: 'task',
      title: 'દવા લાવવી',
      counterparty: 'કિરણ',
      category: 'plumber',
      status: 'pending',
      created_at: '2026-01-03T10:00:00Z',
    },
    {
      id: 'c-gujarati',
      kind: 'payment',
      title: 'કાલે સવારે વીજળીનું બિલ ભરવું',
      counterparty: 'ટોરન્ટ',
      category: 'utility',
      status: 'pending',
      created_at: '2026-01-04T10:00:00Z',
    },
  ],
  serviceRequests: [
    {
      id: 's-leak',
      service_type: 'plumbing',
      title: 'બાથરૂમમાં પાણી લીક',
      description: 'કુલરનું પાણી સાંભળો',
      locality: 'Satellite',
      status: 'READY',
      created_at: '2026-01-06T10:00:00Z',
    },
    {
      id: 's-tamil',
      service_type: 'plumbing',
      title: 'குளியலறை குழாய் சரிசெய்ய',
      description: 'நீர் கசிவு',
      locality: 'சென்னை',
      status: 'READY',
      created_at: '2026-01-07T10:00:00Z',
    },
  ],
  vendors: [
    {
      id: 'v-ramesh',
      name: 'રમેશ પ્લમ્બર',
      service_types: ['plumbing', 'electrical'],
      locality: 'Satellite',
      created_at: '2026-01-01T10:00:00Z',
    },
    {
      id: 'v-tamil',
      name: 'முருகன்',
      service_types: ['plumbing'],
      locality: 'சென்னை',
      created_at: '2026-01-02T10:00:00Z',
    },
  ],
  memory: [
    {
      id: 'm-lang',
      kind: 'preference',
      key: 'preferred_language',
      text_value: 'ગુજરાતી',
      updated_at: '2026-01-08T10:00:00Z',
    },
    {
      id: 'm-null',
      kind: 'household',
      key: 'gas_agency',
      text_value: null,
      created_at: '2026-01-08T10:00:00Z',
    },
  ],
  sessions: [
    {
      id: 'l-1',
      lesson_id: 'money.budget.1',
      feedback: 'plumber lesson was useful',
      created_at: '2026-01-09T10:00:00Z',
    },
    {
      id: 'l-2',
      lesson_id: 'service.calling.2',
      feedback: null,
      created_at: '2026-01-10T10:00:00Z',
    },
  ],
};

/** n commitments whose title matches "plumber". */
function manyMatches(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: `p-${String(i).padStart(3, '0')}`,
    kind: 'task',
    title: `plumber job ${i}`,
    status: 'pending',
    created_at: `2026-01-01T00:${String(i % 60).padStart(2, '0')}:00Z`,
  }));
}

const scoreOf = (list, id) => list.find((r) => r.id === id)?.score;

// ------------------------------------------------------------------ tests

test('tokenise keeps Indic matras and drops punctuation', () => {
  const tokens = tokenise('કાલે સવારે 10 વાગ્યે, Plumberને');
  assert.deepEqual(tokens, ['કાલે', 'સવારે', '10', 'વાગ્યે', 'plumberને']);
  assert.ok(tokens.includes('કાલે'));
  assert.ok(tokens.includes('વાગ્યે'));
  assert.ok(tokens.includes('plumberને'));
  assert.ok(tokens.includes('10'));
  assert.ok(!tokens.some((t) => t.includes(',')));
  // a matra is never split off its base letter
  assert.ok(tokens.every((t) => t.normalize('NFC') === t));
});

test('tokenise keeps Tamil / Devanagari marks and normalises NFD to NFC', () => {
  assert.deepEqual(tokenise('வெள்ளிக்கிழமை குளியலறை குழாய்'), [
    'வெள்ளிக்கிழமை',
    'குளியலறை',
    'குழாய்',
  ]);
  assert.deepEqual(tokenise('குளியலறை'), tokenise('குளியலறை'.normalize('NFD')));
  assert.deepEqual(tokenise('नल ठीक करवाना है, 2 बजे'), ['नल', 'ठीक', 'करवाना', 'है', '2', 'बजे']);
  assert.deepEqual(tokenise('  '), []);
  assert.deepEqual(tokenise(null), []);
  assert.deepEqual(tokenise(undefined), []);
  assert.deepEqual(tokenise(1234), ['1234']);
  assert.ok(TOKEN_RE instanceof RegExp);
});

test('tokenise covers all supported scripts without dropping marks', () => {
  const samples = {
    gu: 'કાલે સવારે',
    hi: 'कल सुबह',
    ta: 'நாளை காலை',
    te: 'రేపు ఉదయం',
    kn: 'ನಾಳೆ ಬೆಳಿಗ್ಗೆ',
    ml: 'നാളെ രാവിലെ',
    bn: 'কাল সকাল',
    mr: 'उद्या सकाळी',
    pa: 'ਕੱਲ੍ਹ ਸਵੇਰੇ',
    or: 'କାଲି ସକାଳେ',
    en: 'Tomorrow morning',
  };
  for (const [lang, text] of Object.entries(samples)) {
    const tokens = tokenise(text);
    assert.equal(tokens.length, 2, `${lang}: expected 2 tokens, got ${tokens.join('|')}`);
    assert.ok(tokens.every((t) => t.length > 0 && t.normalize('NFC') === t), `${lang} tokens not NFC`);
  }
});

test('field weights: title/name 3, secondary 2, rest 1', () => {
  assert.equal(fieldWeight('title'), 3);
  assert.equal(fieldWeight('name'), 3);
  assert.equal(fieldWeight('counterparty'), 2);
  assert.equal(fieldWeight('description'), 2);
  assert.equal(fieldWeight('text_value'), 2);
  assert.equal(fieldWeight('category'), 1);
  assert.equal(fieldWeight('locality'), 1);
  assert.equal(fieldWeight('status'), 1);

  assert.equal(scoreItem({ title: 'plumber visit' }, ['plumber']), 3);
  assert.equal(scoreItem({ name: 'plumber co' }, ['plumber']), 3);
  assert.equal(scoreItem({ description: 'plumber needed' }, ['plumber']), 2);
  assert.equal(scoreItem({ category: 'plumber' }, ['plumber']), 1);
  assert.equal(scoreItem({ status: 'plumber' }, ['plumber']), 1);

  // per token only the best field counts, and tokens sum
  assert.equal(scoreItem({ title: 'plumber', category: 'plumber' }, ['plumber']), 3);
  assert.equal(scoreItem({ title: 'plumber call', description: 'plumber' }, ['plumber', 'call']), 3 + 3);
  assert.equal(scoreItem({ title: 'nothing here' }, ['plumber']), 0);
  assert.equal(scoreItem({ title: 'plumber' }, []), 0);
  assert.equal(scoreItem(null, ['plumber']), 0);
  assert.equal(scoreItem(undefined, ['plumber']), 0);
});

test('scoreItem matches by prefix only and handles arrays, numbers and nulls', () => {
  assert.equal(scoreItem({ name: 'રમેશ પ્લમ્બર' }, ['રમે']), 3);
  assert.equal(scoreItem({ name: 'રમેશ' }, ['રમેશભાઈ']), 0, 'query longer than field token must not match');
  assert.equal(scoreItem({ service_types: ['plumbing', 'electrical'] }, ['elect']), 2);
  assert.equal(scoreItem({ amount: 1500 }, ['1500']), 1);
  assert.equal(scoreItem({ title: 'x', text_value: null }, ['x']), 3);
  assert.equal(scoreItem({ id: 'plumber', workspace_id: 'plumber' }, ['plumber']), 0, 'ids are never searched');
});

test('searchAll ranks a title hit above a category hit', () => {
  const results = searchAll(docs, 'plumber');
  const title = results.find((r) => r.id === 'c-title-hit');
  const category = results.find((r) => r.id === 'c-category-hit');
  assert.ok(title && category, 'both rows should match');
  assert.equal(title.score, 3);
  assert.equal(category.score, 1);
  assert.ok(results.indexOf(title) < results.indexOf(category));
  // every title-level hit (score 3) sits above every category-level hit (score 1)
  const scores = results.map((r) => r.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.equal(scores[scores.length - 1], 1);
});

test('multi-term query ranks the row matching both terms above one matching one', () => {
  const results = searchAll(docs, 'plumber ફોન');
  const both = results.find((r) => r.id === 'c-plumber');
  const onlyOne = results.find((r) => r.id === 'c-title-hit');
  assert.ok(both && onlyOne);
  assert.equal(both.score, 3 + 3);
  assert.equal(onlyOne.score, 3);
  assert.equal(results[0].id, 'c-plumber');
  assert.ok(results.indexOf(both) < results.indexOf(onlyOne));
});

test('Gujarati and Tamil queries find the right rows', () => {
  const gu = searchAll(docs, 'કાલે સવારે');
  assert.equal(gu[0].id, 'c-gujarati');
  assert.equal(gu[0].kind, 'commitment');
  assert.equal(gu[0].href, 'money.html?open=c-gujarati');
  assert.equal(gu[0].subtitle, 'ટોરન્ટ · pending');

  const guPartial = searchAll(docs, 'વીજળીનું');
  assert.equal(guPartial[0].id, 'c-gujarati');

  const ta = searchAll(docs, 'குளியலறை');
  assert.ok(ta.some((r) => r.id === 's-tamil'), 'Tamil service request should match');
  assert.equal(ta[0].id, 's-tamil');
  assert.equal(ta[0].href, 'service.html?open=s-tamil');
  // the vendor's own name is 'முருகன்', so a 'குளியலறை' query must not pull it in
  assert.ok(!ta.some((r) => r.id === 'v-tamil'));
  assert.ok(searchAll(docs, 'முருகன்').some((r) => r.id === 'v-tamil'), 'Tamil vendor name should match');

  const taLocality = searchAll(docs, 'சென்னை');
  assert.deepEqual(taLocality.map((r) => r.id).sort(), ['s-tamil', 'v-tamil']);
});

test('empty and too-short queries return nothing and never throw', () => {
  for (const q of ['', '   ', '!!', 'a', 'અ', null, undefined, 0]) {
    assert.deepEqual(searchAll(docs, q), [], `query ${JSON.stringify(q)} should yield []`);
  }
  assert.deepEqual(searchAll(docs, '!!'), []);
  assert.deepEqual(searchAll(undefined, 'plumber'), []);
  assert.deepEqual(searchAll({}, 'plumber'), []);
  assert.deepEqual(searchAll(null, 'plumber'), []);
  // missing / null / non-array sources are skipped, other sources still work
  const partial = searchAll({ commitments: docs.commitments, vendors: null, memory: undefined }, 'plumber');
  assert.ok(partial.length > 0);
  assert.ok(partial.every((r) => r.kind === 'commitment'));
});

test('searchAll result shape and href mapping per kind', () => {
  const results = searchAll(docs, 'plumber');
  assert.ok(results.length > 0);
  for (const r of results) {
    assert.deepEqual(
      Object.keys(r).sort(),
      ['href', 'id', 'kind', 'score', 'subtitle', 'title'],
      'exactly the six public fields'
    );
    assert.equal(typeof r.title, 'string');
    assert.equal(typeof r.subtitle, 'string');
    assert.equal(typeof r.score, 'number');
    assert.ok(r.score > 0);
  }

  const byId = (id) => searchAll(docs, 'plumber').find((r) => r.id === id);
  assert.equal(byId('c-title-hit').href, 'dashboard.html?open=c-title-hit'); // task
  assert.equal(byId('c-plumber').href, 'money.html?open=c-plumber'); // expense
  assert.equal(byId('c-category-hit').href, 'dashboard.html?open=c-category-hit');

  assert.equal(searchAll(docs, 'બિલ')[0].href, 'money.html?open=c-gujarati'); // payment

  const vendor = searchAll(docs, 'રમેશ').find((r) => r.kind === 'vendor');
  assert.equal(vendor.href, 'service.html?open=v-ramesh');
  assert.equal(vendor.subtitle, 'Satellite · plumbing, electrical');

  const mem = searchAll(docs, 'ગુજરાતી').find((r) => r.kind === 'memory');
  assert.equal(mem.href, 'more.html?open=m-lang');
  assert.equal(mem.title, 'preferred_language');
  assert.equal(mem.subtitle, 'ગુજરાતી');

  const learn = searchAll(docs, 'budget').find((r) => r.kind === 'learning');
  assert.equal(learn.href, 'learn.html?open=l-1');
  assert.equal(learn.title, 'money.budget.1');
});

test('cap: 40 matching rows yield exactly 20, and limit is honoured', () => {
  const big = { commitments: manyMatches(40) };
  const results = searchAll(big, 'plumber');
  assert.equal(results.length, 20);
  assert.equal(new Set(results.map((r) => r.id)).size, 20, 'no duplicates');
  assert.equal(searchAll(big, 'plumber', 5).length, 5);
  assert.equal(searchAll(big, 'plumber', 0).length, 0);
  assert.equal(searchAll(big, 'plumber', 100).length, 40);
  assert.equal(searchAll(big, 'plumber', undefined).length, 20);
});

test('tie-break: kind order, then recency desc, then id asc', () => {
  // same score (3) everywhere, same timestamp → kind order must decide
  const tie = {
    sessions: [{ id: 'l-a', lesson_id: 'plumber basics', created_at: '2026-01-01T00:00:00Z' }],
    memory: [{ id: 'm-a', key: 'plumber', created_at: '2026-01-01T00:00:00Z' }],
    vendors: [{ id: 'v-a', name: 'plumber', created_at: '2026-01-01T00:00:00Z' }],
    serviceRequests: [{ id: 's-a', title: 'plumber', created_at: '2026-01-01T00:00:00Z' }],
    commitments: [{ id: 'c-a', title: 'plumber', created_at: '2026-01-01T00:00:00Z' }],
  };
  const order = searchAll(tie, 'plumber');
  assert.deepEqual(order.map((r) => r.kind), ['commitment', 'service', 'vendor', 'memory', 'learning']);
  assert.ok(order.every((r) => r.score === 3));

  // same kind, same score → newest first
  const recency = {
    commitments: [
      { id: 'old', title: 'plumber', created_at: '2025-01-01T00:00:00Z' },
      { id: 'new', title: 'plumber', updated_at: '2026-06-01T00:00:00Z', created_at: '2025-01-01T00:00:00Z' },
      { id: 'mid', title: 'plumber', created_at: '2025-09-01T00:00:00Z' },
    ],
  };
  assert.deepEqual(searchAll(recency, 'plumber').map((r) => r.id), ['new', 'mid', 'old']);

  // same kind, same score, same timestamp → id ascending
  const ids = {
    commitments: [
      { id: 'b', title: 'plumber', created_at: '2026-01-01T00:00:00Z' },
      { id: 'a', title: 'plumber', created_at: '2026-01-01T00:00:00Z' },
      { id: 'c', title: 'plumber', created_at: '2026-01-01T00:00:00Z' },
    ],
  };
  assert.deepEqual(searchAll(ids, 'plumber').map((r) => r.id), ['a', 'b', 'c']);

  // rows with no timestamp at all still order deterministically by id
  const noDates = { commitments: [{ id: 'z', title: 'plumber' }, { id: 'y', title: 'plumber' }] };
  assert.deepEqual(searchAll(noDates, 'plumber').map((r) => r.id), ['y', 'z']);
});

test('searchAll is deterministic across repeated runs', () => {
  const first = searchAll(docs, 'plumber');
  const second = searchAll(docs, 'plumber');
  assert.deepEqual(first, second);
  assert.deepEqual(JSON.stringify(first), JSON.stringify(second));

  const tieRun = { commitments: manyMatches(12) };
  assert.deepEqual(searchAll(tieRun, 'plumber'), searchAll(tieRun, 'plumber'));
});

test('rows with missing or null fields are handled without throwing', () => {
  const messy = {
    commitments: [{ id: 'x' }, { id: 'y', title: null, counterparty: null, status: null }, null, 'nope'],
    serviceRequests: [{ id: 's', title: 'plumber', locality: null, description: undefined }],
    vendors: [{ id: 'v', name: 'plumber', service_types: null }],
    memory: [{ id: 'm', key: 'plumber', text_value: null }],
    sessions: [{ id: 'l', lesson_id: 'plumber', feedback: undefined }],
  };
  const results = searchAll(messy, 'plumber');
  // the two empty commitment rows and the junk entries are skipped, the other four match
  assert.equal(results.length, 4);
  assert.ok(!results.some((r) => r.kind === 'commitment'));
  assert.ok(results.every((r) => typeof r.title === 'string' && typeof r.subtitle === 'string'));
  assert.ok(results.every((r) => r.href.includes('?open=')));
  // a memory row with a long text_value gets a shortened subtitle
  const long = searchAll(
    { memory: [{ id: 'm-long', key: 'note', text_value: 'plumber '.repeat(40) }] },
    'plumber'
  );
  assert.equal(long.length, 1);
  assert.ok(Array.from(long[0].subtitle).length <= 80);
});
