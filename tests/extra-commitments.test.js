// Extra edge-case tests for js/commitments.js.
// All dates are built with the local-time Date constructor so the assertions hold
// in any machine timezone (parseDue works in local time).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseDue, parsePaymentLine, draftFollowup, summarize, isOverdue, toInsert,
  parseExtractResponse, localExtract
} from '../js/commitments.js';

// Fixed clock: Saturday 26 Dec 2026, 09:00 local time.
const NOW = new Date(2026, 11, 26, 9, 0, 0, 0);
const at = (y, m, d, h, mi = 0) => new Date(y, m, d, h, mi, 0, 0);

test('parseDue: "today" defaults to 18:00, tomorrow/ day-after default to 09:00', () => {
  const today = new Date(parseDue('આજે', NOW));
  assert.equal(today.getDate(), 26);
  assert.equal(today.getHours(), 18);
  assert.equal(today.getMinutes(), 0);

  const todayEn = new Date(parseDue('today', NOW));
  assert.equal(todayEn.getDate(), 26);
  assert.equal(todayEn.getHours(), 18);

  for (const word of ['કાલે', 'આવતીકાલે', 'tomorrow', 'कल']) {
    const t = new Date(parseDue(word, NOW));
    assert.equal(t.getDate(), 27, word);
    assert.equal(t.getHours(), 9, word);
  }

  for (const word of ['પરમદિવસે', 'day after tomorrow']) {
    const t = new Date(parseDue(word, NOW));
    assert.equal(t.getDate(), 28, word);
    assert.equal(t.getHours(), 9, word);
  }
});

test('parseDue: explicit dates in ISO, dd/mm, dd-mm-yyyy and month-name forms agree', () => {
  const expected = at(2026, 11, 28, 10).getTime(); // 28 Dec 2026, 10:00 default
  for (const s of ['2026-12-28', '28/12', '28/12/2026', '28-12-2026', 'due 28 Dec', '28 ડિસેમ્બર', '28 ડિસે']) {
    const t = parseDue(s, NOW);
    assert.ok(t, `expected a date for ${s}`);
    assert.equal(new Date(t).getTime(), expected, s);
  }
});

test('parseDue: an explicit year in the past is not rolled forward', () => {
  const t = new Date(parseDue('2025-01-05', NOW));
  assert.equal(t.getFullYear(), 2025);
  assert.equal(t.getMonth(), 0);
  assert.equal(t.getDate(), 5);
  assert.equal(t.getHours(), 10);
});

test('parseDue: time with સવારે / સાંજે / am / pm', () => {
  const morning = new Date(parseDue('સવારે 10 વાગ્યે', NOW));
  assert.equal(morning.getDate(), 26);
  assert.equal(morning.getHours(), 10);
  assert.equal(morning.getMinutes(), 0);

  const evening = new Date(parseDue('સાંજે 7 વાગ્યે', NOW));
  assert.equal(evening.getDate(), 26);
  assert.equal(evening.getHours(), 19);

  // an already-24h hour is not shifted twice
  assert.equal(new Date(parseDue('સાંજે 19 વાગ્યે', NOW)).getHours(), 19);

  // 12 am / morning-12 is midnight, 12 pm is noon
  assert.equal(new Date(parseDue('12 pm', NOW)).getHours(), 12);
  const midnight = new Date(parseDue('સવારે 12 વાગ્યે', NOW));
  assert.equal(midnight.getHours(), 0);
  assert.equal(midnight.getDate(), 27, 'midnight already passed today, so it moves to tomorrow');

  // explicit minutes are kept
  const withMinutes = new Date(parseDue('10:30 વાગ્યે', NOW));
  assert.equal(withMinutes.getHours(), 10);
  assert.equal(withMinutes.getMinutes(), 30);
});

test('parseDue: a time earlier than now rolls to tomorrow', () => {
  const past = new Date(parseDue('સવારે 8 વાગ્યે', NOW)); // 08:00 < 09:00
  assert.equal(past.getDate(), 27);
  assert.equal(past.getHours(), 8);

  const lateNow = at(2026, 11, 26, 21, 0);
  const pastEvening = new Date(parseDue('સાંજે 7 વાગ્યે', lateNow)); // 19:00 < 21:00
  assert.equal(pastEvening.getDate(), 27);
  assert.equal(pastEvening.getHours(), 19);
});

test('parseDue: blank / unrecognised / out-of-range input returns null', () => {
  assert.equal(parseDue('', NOW), null);
  assert.equal(parseDue('   ', NOW), null);
  assert.equal(parseDue(null, NOW), null);
  assert.equal(parseDue(undefined, NOW), null);
  assert.equal(parseDue('કંઈ નહીં', NOW), null);
  assert.equal(parseDue('32/12', NOW), null, 'day 32 is out of range');
  assert.equal(parseDue('2026-13-40', NOW), null, 'month 13 / day 40 are out of range');
  // current behaviour: a bare HH:MM with no વાગ્યે/am/pm suffix is not a time
  assert.equal(parseDue('10:30', NOW), null);
});

test('parsePaymentLine: payable direction (English and Gujarati markers)', () => {
  const en = parsePaymentLine('Ramesh Traders / ₹5,000 / payable', NOW);
  assert.equal(en.kind, 'payment');
  assert.equal(en.counterparty, 'Ramesh Traders');
  assert.equal(en.person, 'Ramesh Traders');
  assert.equal(en.amount, 5000);
  assert.equal(en.status, 'pending');
  assert.equal(en.meta.direction, 'payable');
  assert.equal(en.meta.invoice, null);
  assert.equal(en.due_at, null);
  assert.equal(en.title, 'Ramesh Traders');

  const gu = parsePaymentLine('રમેશ ટ્રેડર્સ / ₹2,500 / આપવાના', NOW);
  assert.equal(gu.meta.direction, 'payable');
  assert.equal(gu.amount, 2500);
  assert.equal(gu.status, 'pending');

  const receivable = parsePaymentLine('ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending', NOW);
  assert.equal(receivable.meta.direction, 'receivable');
});

test('parsePaymentLine: missing invoice / missing party / too few fields', () => {
  const noInv = parsePaymentLine('Ramesh / ₹5,000 / due 30 Dec', NOW);
  assert.equal(noInv.meta.invoice, null);
  assert.equal(noInv.title, 'Ramesh', 'no dangling "·" separator when there is no invoice');
  assert.equal(noInv.counterparty, 'Ramesh');
  assert.equal(new Date(noInv.due_at).getDate(), 30);
  assert.equal(new Date(noInv.due_at).getMonth(), 11);

  const amountOnly = parsePaymentLine('₹100 / pending', NOW);
  assert.equal(amountOnly.amount, 100);
  assert.equal(amountOnly.counterparty, null);
  assert.equal(amountOnly.person, null);
  assert.equal(amountOnly.title, 'પેમેન્ટ', 'falls back to a generic payment title');
  assert.equal(amountOnly.status, 'pending');

  assert.equal(parsePaymentLine('just one field', NOW), null, 'needs at least two segments');
  assert.equal(parsePaymentLine(' / | ', NOW), null, 'no party and no amount');
  assert.equal(parsePaymentLine('', NOW), null);
  assert.equal(parsePaymentLine(null, NOW), null);
});

test('parsePaymentLine: settled line becomes verified; duplicate amounts keep the first', () => {
  const paid = parsePaymentLine('ABC / INV-9 / ₹100 / paid', NOW);
  assert.equal(paid.status, 'verified');
  assert.equal(paid.meta.invoice, 'INV-9');
  assert.equal(paid.title, 'ABC · INV-9');

  const dup = parsePaymentLine('A / ₹100 / ₹200 / B', NOW);
  assert.equal(dup.amount, 100, 'first amount wins');
  assert.equal(dup.counterparty, 'A');
});

test('draftFollowup: gu / hi / en wording and fallback language', () => {
  const full = {
    counterparty: 'ABC Stores', amount: 12000,
    due_at: at(2026, 11, 28, 10).toISOString(),
    meta: { invoice: 'INV-001' }
  };
  const gu = draftFollowup(full, 'gu');
  assert.match(gu, /^નમસ્તે ABC Stores,/);
  assert.match(gu, /બિલ INV-001/);
  assert.match(gu, /₹12,000/);
  assert.match(gu, /28 (Dec|ડિસે)/);
  assert.match(gu, /આભાર\.$/);

  const hi = draftFollowup(full, 'hi');
  assert.match(hi, /^नमस्ते ABC Stores,/);
  assert.match(hi, /बिल INV-001/);
  assert.match(hi, /₹12,000/);
  assert.match(hi, /28 (Dec|ડિસે|दिस)/);
  assert.match(hi, /धन्यवाद।$/);

  const en = draftFollowup(full, 'en');
  assert.match(en, /^Hello ABC Stores,/);
  assert.match(en, /Invoice INV-001 for ₹12,000 is pending/);
  assert.match(en, /due on 28 Dec 2026/); // en uses en-IN
  assert.match(en, /Thank you\.$/);

  // minimal payment: no name, no invoice, no due date, no amount
  const bare = { };
  assert.match(draftFollowup(bare, 'en'), /^Hello,/);
  assert.doesNotMatch(draftFollowup(bare, 'en'), /Invoice INV/);
  assert.match(draftFollowup(bare, 'en'), /₹0/);
  assert.match(draftFollowup(bare, 'gu'), /^નમસ્તે,/);
  assert.match(draftFollowup(bare, 'hi'), /^नमस्ते,/);

  // person is used when counterparty is missing; unknown language falls back to Gujarati
  const byPerson = { person: 'Ramesh', amount: 500 };
  assert.match(draftFollowup(byPerson, 'en'), /^Hello Ramesh,/);
  assert.match(draftFollowup(byPerson, 'ta'), /^નમસ્તે Ramesh,/);
  assert.match(draftFollowup(byPerson), /^નમસ્તે Ramesh,/, 'default language is Gujarati');
});

test('summarize: empty and non-array input yields all-zero counters', () => {
  for (const input of [[], null, undefined, 'nope', 42, {}]) {
    assert.deepEqual(summarize(input, NOW), {
      total: 0, pending: 0, done: 0, overdue: 0, today: 0, amount: 0
    }, `input: ${String(input)}`);
  }
});

test('summarize: items without a status count as pending, null due_at is not today/overdue', () => {
  const list = [
    { kind: 'task', due_at: at(2026, 11, 25, 10).toISOString(), amount: 100 },        // overdue, no status
    { kind: 'task', status: 'pending', due_at: at(2026, 11, 26, 12).toISOString() },  // today, not overdue
    { kind: 'task', status: 'done' },                                                 // done, no due date
    { kind: 'payment', status: 'verified', due_at: at(2026, 11, 20, 10).toISOString(), amount: 50 },
    { kind: 'task', status: 'pending', due_at: null }                                 // no due date
  ];
  const s = summarize(list, NOW);
  assert.equal(s.total, 5);
  assert.equal(s.pending, 3);
  assert.equal(s.done, 2);
  assert.equal(s.overdue, 1);
  assert.equal(s.today, 1);
  assert.equal(s.amount, 150);
});

test('isOverdue: exact boundary is not overdue, one millisecond earlier is', () => {
  const due = at(2026, 11, 26, 9).toISOString();
  assert.equal(isOverdue({ due_at: due, status: 'pending' }, NOW), false, 'due == now is not overdue');
  assert.equal(isOverdue({ due_at: due, status: 'pending' }, new Date(NOW.getTime() + 1)), true);
  assert.equal(isOverdue({ due_at: due, status: 'pending' }, new Date(NOW.getTime() - 1)), false);
  assert.equal(isOverdue({ due_at: due, status: 'confirmed' }, new Date(NOW.getTime() + 1)), true);
});

test('isOverdue: terminal statuses, missing or unparsable due dates, null item', () => {
  const past = at(2020, 0, 1, 10).toISOString();
  assert.equal(isOverdue({ due_at: past, status: 'done' }, NOW), false);
  assert.equal(isOverdue({ due_at: past, status: 'verified' }, NOW), false);
  assert.equal(isOverdue({ due_at: past, status: 'pending' }, NOW), true);
  assert.equal(isOverdue({ status: 'pending' }, NOW), false);
  assert.equal(isOverdue({ due_at: null, status: 'pending' }, NOW), false);
  assert.equal(isOverdue({ due_at: 'not-a-date', status: 'pending' }, NOW), false);
  assert.equal(isOverdue({ due_at: '', status: 'pending' }, NOW), false);
  assert.equal(isOverdue(null, NOW), false);
  assert.equal(isOverdue(undefined, NOW), false);
});

test('toInsert: clamps a very long title to 200 characters and keeps the first ones', () => {
  const long = 'ક'.repeat(300);
  const row = toInsert({ kind: 'task', title: '  ' + long + '  ' });
  assert.equal(row.title.length, 200);
  assert.equal(row.title, 'ક'.repeat(200));
  assert.equal(row.source, 'text', 'source defaults to text');
  assert.equal(row.status, 'pending');
  assert.equal(row.workspace_id, null);
  assert.equal(row.created_by, null);
  assert.equal(row.assigned_to, null);
  assert.deepEqual(row.meta, {});
});

test('toInsert: empty titles fall back, amounts are coerced, unknown kinds and bad meta are normalised', () => {
  assert.equal(toInsert({ title: '   ' }).title, '—');
  assert.equal(toInsert({}).title, '—');
  // current behaviour: toInsert expects an item object and throws on null
  assert.throws(() => toInsert(null), TypeError);
  assert.equal(toInsert({ title: 'x', amount: '50' }).amount, 50);
  assert.equal(toInsert({ title: 'x', amount: null }).amount, null);
  assert.equal(toInsert({ title: 'x', amount: undefined }).amount, null);
  assert.equal(toInsert({ kind: 'bogus', title: 'x' }).kind, 'task');
  assert.equal(toInsert({ kind: 'practice', title: 'x' }).status, 'pending');
  assert.equal(toInsert({ kind: 'expense', title: 'x' }).status, 'confirmed');
  assert.equal(toInsert({ kind: 'payment', title: 'x', status: 'verified' }).status, 'verified');
  assert.deepEqual(toInsert({ title: 'x', meta: 'not-an-object' }).meta, {});
  const meta = { invoice: 'INV-1' };
  assert.equal(toInsert({ title: 'x', meta }).meta, meta, 'a valid meta object is passed through');
  assert.equal(toInsert({ title: 'x', person: 'Ramesh' }).counterparty, 'Ramesh');
});

test('parseExtractResponse: fenced JSON, prose-wrapped JSON, nested containers and junk', () => {
  const fenced = parseExtractResponse('```json\n{"items":[{"kind":"task","title":"મિટિંગ"}]}\n```');
  assert.equal(fenced.length, 1);
  assert.equal(fenced[0].title, 'મિટિંગ');

  const fencedArray = parseExtractResponse('```\n[{"title":"a"}]\n```');
  assert.equal(fencedArray.length, 1);
  assert.equal(fencedArray[0].title, 'a');

  const prose = parseExtractResponse('Here you go: {"title":"b","kind":"nope"} — hope that helps!');
  assert.equal(prose.length, 1);
  assert.equal(prose[0].title, 'b');
  assert.equal(prose[0].kind, 'task', 'unknown kind falls back to task');

  assert.equal(parseExtractResponse('{"commitments":[{"title":"c"}]}')[0].title, 'c');
  assert.equal(parseExtractResponse({ commitments: [{ title: 'd' }] })[0].title, 'd');

  // junk in every shape
  assert.deepEqual(parseExtractResponse('not json at all'), []);
  assert.deepEqual(parseExtractResponse('```json\n{"oops"\n```'), []);
  assert.deepEqual(parseExtractResponse(''), []);
  assert.deepEqual(parseExtractResponse(null), []);
  assert.deepEqual(parseExtractResponse('{"items":[]}'), []);
  assert.deepEqual(parseExtractResponse('[1, "two", null]'), [], 'non-object entries are dropped');
  assert.deepEqual(parseExtractResponse('[{"title":"   "}]'), [], 'blank titles are dropped');
  assert.deepEqual(parseExtractResponse('{"foo":"bar"}'), [], 'object with no kind/title/array');
});

test('parseExtractResponse: field coercion and truncation', () => {
  const out = parseExtractResponse(JSON.stringify([
    { title: 't', amount: 'abc' },
    { name: 'from-name', amount: '' },
    { title: 'x'.repeat(300), person: 'p'.repeat(200), due_at: 'd'.repeat(80), category: 'c'.repeat(80) },
    { title: 'y', amount: '20', person: 'મમ્મી', meta: 'nope' }
  ]));
  assert.equal(out.length, 4);
  assert.equal(out[0].amount, null, 'non-numeric amount becomes null');
  assert.equal(out[1].title, 'from-name', 'name is used when title is missing');
  assert.equal(out[1].amount, null, 'empty-string amount becomes null');
  assert.equal(out[1].counterparty, null);
  assert.equal(out[2].title.length, 200);
  assert.equal(out[2].person.length, 120);
  assert.equal(out[2].counterparty.length, 120);
  assert.equal(out[2].due_at.length, 40);
  assert.equal(out[2].category.length, 60);
  assert.equal(out[3].amount, 20);
  assert.equal(out[3].person, 'મમ્મી');
  assert.equal(out[3].counterparty, 'મમ્મી', 'counterparty mirrors person when absent');
  assert.deepEqual(out[3].meta, {}, 'non-object meta becomes {}');
});

test('localExtract: a structured payment line goes through parsePaymentLine, blank input gives nothing', () => {
  const items = localExtract('ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending', NOW);
  assert.equal(items.length, 1);
  assert.equal(items[0].kind, 'payment');
  assert.equal(items[0].counterparty, 'ABC Stores');
  assert.equal(items[0].amount, 12000);
  assert.equal(items[0].meta.invoice, 'INV-001');
  assert.equal(new Date(items[0].due_at).getDate(), 28);

  assert.deepEqual(localExtract('', NOW), []);
  assert.deepEqual(localExtract('   ', NOW), []);
  assert.deepEqual(localExtract(null, NOW), []);
});
