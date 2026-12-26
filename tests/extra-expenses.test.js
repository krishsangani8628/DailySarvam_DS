// Extra edge-case tests for js/expenses.js (additive — does not replace tests/expenses.test.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseAmount, detectCategory, cleanExpenseTitle, parseExpenseText, sumByCategory,
  dailyTotals, monthlyTotal, budgetStatus, formatINR, pendingPayments, CATEGORIES
} from '../js/expenses.js';

const NOW = new Date('2026-12-26T09:00:00.000Z');

// ---------------------------------------------------------------- parseAmount

test('parseAmount: ₹ with space, decimals and Indian grouping', () => {
  assert.equal(parseAmount('₹ 450.50'), 450.5);
  assert.equal(parseAmount('₹1,20,000'), 120000);
  assert.equal(parseAmount('₹ 12.5'), 12.5);
  assert.equal(parseAmount('₹'), null);
});

test('parseAmount: Rs / rs. / INR / रुपये forms', () => {
  assert.equal(parseAmount('Rs 1200'), 1200);
  assert.equal(parseAmount('rs.1,200'), 1200);
  assert.equal(parseAmount('INR 75'), 75);
  assert.equal(parseAmount('100 रुपये'), 100);
});

test('parseAmount: ગુજરાતી રૂપિયા prefix and suffix both work', () => {
  assert.equal(parseAmount('રૂપિયા 500'), 500);
  assert.equal(parseAmount('500 રૂપિયા'), 500);
});

test('parseAmount: bare numbers need allowBare AND a spend hint', () => {
  assert.equal(parseAmount('300', { allowBare: true }), null);
  assert.equal(parseAmount('300'), null);
  assert.equal(parseAmount('300 ખર્ચ', { allowBare: true }), 300);
  assert.equal(parseAmount('1,200 થયું', { allowBare: true }), 1200);
  assert.equal(parseAmount('300 ખર્ચ', { allowBare: false }), null);
});

test('parseAmount: zero, negative and rounding edges', () => {
  assert.equal(parseAmount('₹0'), null);
  assert.equal(parseAmount('₹-5'), null);
  assert.equal(parseAmount('₹0.005'), 0.01); // rounds to 2 decimals, still > 0
  assert.equal(parseAmount('₹99.999'), 100);
  assert.equal(parseAmount(null), null);
  assert.equal(parseAmount(''), null);
});

// ------------------------------------------------------------ detectCategory

test('detectCategory: every one of the 8 categories is reachable', () => {
  assert.equal(detectCategory('ડીઝલ'), 'fuel');
  assert.equal(detectCategory('કિરાણા'), 'groceries');
  assert.equal(detectCategory('દવા'), 'medicine');
  assert.equal(detectCategory('ઇન્ટરનેટ'), 'utilities');
  assert.equal(detectCategory('ટ્રેન'), 'transport');
  assert.equal(detectCategory('સ્વીગી'), 'food');
  assert.equal(detectCategory('વીમો'), 'bill');
  assert.equal(detectCategory('કંઈક અજાણ્યું'), 'other');
  // every mapped category is a member of the exported CATEGORIES list
  for (const c of ['fuel', 'groceries', 'medicine', 'utilities', 'transport', 'food', 'bill', 'other']) {
    assert.ok(CATEGORIES.includes(c), `CATEGORIES should include ${c}`);
  }
  assert.equal(CATEGORIES.length, 8);
});

test('detectCategory: unknown / empty / null input falls back to other', () => {
  assert.equal(detectCategory(''), 'other');
  assert.equal(detectCategory(null), 'other');
  assert.equal(detectCategory(undefined), 'other');
  assert.equal(detectCategory('ઉબર'), 'other'); // latin "uber" is a keyword, ગુજરાતી spelling is not
  assert.equal(detectCategory('zxqv'), 'other');
});

test('detectCategory: first matching keyword wins (fuel beats groceries)', () => {
  assert.equal(detectCategory('પેટ્રોલ અને દૂધ'), 'fuel');
  assert.equal(detectCategory('વીજળીનું બિલ'), 'utilities'); // utilities listed before bill
  assert.equal(detectCategory('બિલ'), 'bill');
});

// --------------------------------------------------------- cleanExpenseTitle

test('cleanExpenseTitle: empty / amount-only input falls back to ખર્ચ', () => {
  assert.equal(cleanExpenseTitle(''), 'ખર્ચ');
  assert.equal(cleanExpenseTitle(null), 'ખર્ચ');
  assert.equal(cleanExpenseTitle('₹450'), 'ખર્ચ');
  assert.equal(cleanExpenseTitle('500 રૂપિયા'), 'ખર્ચ');
  assert.equal(cleanExpenseTitle('Rs. 1,200 થયું'), 'ખર્ચ');
});

test('cleanExpenseTitle: strips date word, trailing verb and punctuation', () => {
  assert.equal(cleanExpenseTitle('ગઈકાલે દૂધ ₹60'), 'દૂધ');
  assert.equal(cleanExpenseTitle('પેટ્રોલ ₹300 થયું.'), 'પેટ્રોલ');
  assert.equal(cleanExpenseTitle('દૂધ ₹60।'), 'દૂધ');
  assert.equal(cleanExpenseTitle('today tea ₹20 spent'), 'tea');
  assert.equal(cleanExpenseTitle('  ચા   ₹10  '), 'ચા');
});

test('cleanExpenseTitle: a bare number that is not an amount is still removed', () => {
  assert.equal(cleanExpenseTitle('10 વાગ્યે મિટિંગ'), 'વાગ્યે મિટિંગ');
});

// --------------------------------------------------------- parseExpenseText

test('parseExpenseText: two amounts in one sentence split into two expenses', () => {
  const items = parseExpenseText('પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250', NOW);
  assert.equal(items.length, 2);
  assert.deepEqual(items.map((i) => i.amount), [300, 250]);
  assert.deepEqual(items.map((i) => i.category), ['fuel', 'food']);
  assert.deepEqual(items.map((i) => i.title), ['પેટ્રોલ', 'બહારનું ખાવાનું']);
  assert.ok(items.every((i) => i.kind === 'expense' && i.due_at === NOW.toISOString()));
});

test('parseExpenseText: semicolons and newlines also separate items', () => {
  assert.equal(parseExpenseText('દૂધ ₹450; પેટ્રોલ ₹300', NOW).length, 2);
  assert.deepEqual(parseExpenseText('દૂધ ₹450\nપેટ્રોલ ₹300', NOW).map((i) => i.title), ['દૂધ', 'પેટ્રોલ']);
});

test('parseExpenseText: commas inside Indian-grouped amounts do not split', () => {
  const items = parseExpenseText('ફ્લેટ ₹1,20,000', NOW);
  assert.equal(items.length, 1);
  assert.equal(items[0].amount, 120000);
  assert.equal(items[0].title, 'ફ્લેટ');
  assert.equal(items[0].category, 'other');
});

test('parseExpenseText: text with no amount returns an empty array', () => {
  assert.deepEqual(parseExpenseText('', NOW), []);
  assert.deepEqual(parseExpenseText('કંઈ નહીં', NOW), []);
  assert.deepEqual(parseExpenseText(null, NOW), []);
});

// ------------------------------------------------------------- sumByCategory

test('sumByCategory: unknown category is folded into other, sorted desc', () => {
  const out = sumByCategory([
    { category: 'food', amount: 100 },
    { category: 'bogus', amount: 50 },
    { category: 'other', amount: 25 },
    { category: 'food', amount: 10.5 }
  ]);
  assert.deepEqual(out, [
    { category: 'food', total: 110.5 },
    { category: 'other', total: 75 }
  ]);
});

test('sumByCategory: empty or non-array input returns []', () => {
  assert.deepEqual(sumByCategory([]), []);
  assert.deepEqual(sumByCategory(null), []);
  assert.deepEqual(sumByCategory(undefined), []);
});

// --------------------------------------------------------------- dailyTotals

test('dailyTotals: ascending date order, bad dates skipped, created_at fallback', () => {
  const out = dailyTotals([
    { amount: 100, due_at: '2026-12-26T09:00:00Z' },
    { amount: 50, due_at: '2026-12-01T09:00:00Z' },
    { amount: 25, due_at: 'not-a-date' },
    { amount: 10, created_at: '2026-12-26T10:00:00Z' }
  ]);
  assert.deepEqual(out.map((d) => d.date), ['2026-12-01', '2026-12-26']);
  assert.equal(out[0].total, 50);
  assert.equal(out[1].total, 110);
  assert.deepEqual(dailyTotals(null), []);
});

// --------------------------------------------------------------- monthlyTotal

test('monthlyTotal: includes first and last day, excludes neighbours', () => {
  const nov30 = new Date(2026, 10, 30, 12).toISOString();
  const dec1 = new Date(2026, 11, 1, 0, 30).toISOString();
  const dec31 = new Date(2026, 11, 31, 23, 30).toISOString();
  const jan1 = new Date(2027, 0, 1, 0, 5).toISOString();
  const list = [
    { amount: 100, due_at: nov30 },
    { amount: 200, due_at: dec1 },
    { amount: 300, due_at: dec31 },
    { amount: 400, due_at: jan1 }
  ];
  assert.equal(monthlyTotal(list, new Date(2026, 11, 15)), 500);
  assert.equal(monthlyTotal([], new Date(2026, 11, 15)), 0);
  assert.equal(monthlyTotal(null, new Date(2026, 11,15)), 0);
});

// --------------------------------------------------------------- budgetStatus

test('budgetStatus: zero and negative budget are reported as not set', () => {
  assert.deepEqual(budgetStatus(100, 0),
    { set: false, spent: 100, budget: 0, pct: 0, remaining: 0, over: 0 });
  assert.deepEqual(budgetStatus(100, -500),
    { set: false, spent: 100, budget: 0, pct: 0, remaining: 0, over: 0 });
  assert.equal(budgetStatus('abc', 'xyz').set, false);
});

test('budgetStatus: over budget clamps remaining to 0 and reports the overshoot', () => {
  const b = budgetStatus(9000, 8000);
  assert.equal(b.set, true);
  assert.equal(b.pct, 113);
  assert.equal(b.remaining, 0);
  assert.equal(b.over, 1000);
});

test('budgetStatus: exact budget and negative spend', () => {
  const exact = budgetStatus(1000, 1000);
  assert.equal(exact.pct, 100);
  assert.equal(exact.remaining, 0);
  assert.equal(exact.over, 0);

  const neg = budgetStatus(-50, 1000);
  assert.equal(neg.pct, -5);
  assert.equal(neg.remaining, 1050);
  assert.equal(neg.over, 0);

  assert.equal(budgetStatus(0, 1000).remaining, 1000);
  assert.equal(budgetStatus(333, 1000).pct, 33);
});

// ------------------------------------------------------------------ formatINR

test('formatINR: lakh and crore grouping', () => {
  assert.equal(formatINR(1234567), '₹12,34,567');
  assert.equal(formatINR(100000), '₹1,00,000');
  assert.equal(formatINR(10000000), '₹1,00,00,000');
  assert.equal(formatINR(999), '₹999');
});

test('formatINR: decimals, negatives and junk input', () => {
  assert.equal(formatINR(1234.5), '₹1,234.5');
  assert.equal(formatINR(12345.678), '₹12,345.68');
  assert.equal(formatINR(-123456), '₹-1,23,456');
  assert.equal(formatINR('abc'), '₹0');
  assert.equal(formatINR(null), '₹0');
});

// ------------------------------------------------------------- pendingPayments

test('pendingPayments: keeps only unverified payments', () => {
  const list = [
    { kind: 'payment', status: 'pending', amount: 100 },
    { kind: 'payment', status: 'verified', amount: 200 },
    { kind: 'payment', status: 'done', amount: 300 },
    { kind: 'payment', amount: 400 },              // no status → still pending
    { kind: 'task', status: 'pending' },
    { kind: 'expense', status: 'pending' }
  ];
  assert.deepEqual(pendingPayments(list).map((x) => x.amount), [100, 400]);
  assert.deepEqual(pendingPayments(null), []);
  assert.equal(pendingPayments([{ kind: 'payment', status: 'paid', amount: 1 }]).length, 1);
});
