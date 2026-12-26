import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseExpenseText, parseAmount, detectCategory, cleanExpenseTitle, sumAmounts,
  sumByCategory, dailyTotals, monthlyTotal, budgetStatus, pendingPayments, formatINR, dateKey
} from '../js/expenses.js';

const NOW = new Date('2026-12-26T09:00:00.000Z');

test('acceptance 2: three expenses, total ₹1,000, right categories', () => {
  const items = parseExpenseText('આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું.', NOW);
  assert.equal(items.length, 3);
  assert.equal(sumAmounts(items), 1000);
  assert.deepEqual(items.map((i) => i.category), ['groceries', 'fuel', 'food']);
  assert.deepEqual(items.map((i) => i.amount), [450, 300, 250]);
  assert.equal(items[0].title, 'દૂધ અને કરિયાણું');
  assert.equal(items[2].title, 'બહારનું ખાવાનું');
});

test('acceptance 2 extension: daily total adds household ₹350 → ₹1,350', () => {
  const more = parseExpenseText('ઘરનો સામાન ₹350', NOW);
  const base = parseExpenseText('દૂધ ₹450, પેટ્રોલ ₹300, બહારનું ખાવાનું ₹250', NOW);
  assert.equal(sumAmounts([...base, ...more]), 1350);
  const days = dailyTotals([...base, ...more]);
  assert.equal(days.length, 1);
  assert.equal(days[0].date, dateKey(NOW));
  assert.equal(days[0].total, 1350);
});

test('parseAmount: currency forms and bare numbers', () => {
  assert.equal(parseAmount('₹450'), 450);
  assert.equal(parseAmount('Rs. 1,200'), 1200);
  assert.equal(parseAmount('૧૦૦'), null); // Gujarati digits are not parsed — kept simple
  assert.equal(parseAmount('10 વાગ્યે મિટિંગ'), null);
  assert.equal(parseAmount('300', { allowBare: false }), null);
  assert.equal(parseAmount('પેટ્રોલ 300 થયું', { allowBare: true }), 300);
  assert.equal(parseAmount('₹0'), null);
});

test('detectCategory covers the common words', () => {
  assert.equal(detectCategory('પેટ્રોલ'), 'fuel');
  assert.equal(detectCategory('ડૉક્ટર પાસે'), 'medicine');
  assert.equal(detectCategory('વીજળીનું બિલ'), 'utilities');
  assert.equal(detectCategory('રિક્ષા'), 'transport');
  assert.equal(detectCategory('ચા-નાસ્તો'), 'food');
  assert.equal(detectCategory('કંઈક અજાણ્યું'), 'other');
});

test('cleanExpenseTitle strips amount and filler words', () => {
  assert.equal(cleanExpenseTitle('આજે દૂધ ₹60 થયું'), 'દૂધ');
  assert.equal(cleanExpenseTitle('₹450'), 'ખર્ચ');
});

test('sumByCategory, monthlyTotal, budgetStatus', () => {
  const items = parseExpenseText('દૂધ ₹450, પેટ્રોલ ₹300, બહારનું ખાવાનું ₹250', NOW);
  const byCat = sumByCategory(items);
  assert.equal(byCat[0].category, 'groceries');
  assert.equal(byCat[0].total, 450);
  assert.equal(monthlyTotal(items, NOW), 1000);
  const b = budgetStatus(1000, 8000);
  assert.equal(b.set, true);
  assert.equal(b.pct, 13);
  assert.equal(b.remaining, 7000);
  assert.equal(b.over, 0);
  const over = budgetStatus(9000, 8000);
  assert.equal(over.over, 1000);
  assert.equal(over.remaining, 0);
  assert.equal(budgetStatus(100, 0).set, false);
});

test('pendingPayments keeps unpaid payments only', () => {
  const list = [
    { kind: 'payment', status: 'pending', amount: 100 },
    { kind: 'payment', status: 'verified', amount: 200 },
    { kind: 'task', status: 'pending' }
  ];
  assert.equal(pendingPayments(list).length, 1);
});

test('formatINR uses Indian grouping', () => {
  assert.equal(formatINR(12000), '₹12,000');
  assert.equal(formatINR(123456), '₹1,23,456');
  assert.equal(formatINR(0), '₹0');
});
