import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer, QUESTIONS } from '../src/lib/answers.js';
import { change, percent, rupees, short } from '../src/lib/format.js';
import { checkGoal, grow, needed } from '../src/lib/goals.js';
import { MIXES, mix, runChecks, toCsv, totals, trade } from '../src/lib/portfolio.js';
import { SAMPLE_CASH, SAMPLE_HOLDINGS, sampleGoals } from '../src/lib/sample.js';
import { fromVersion2, read } from '../src/lib/storage.js';

const h = (id, more) => ({ id, symbol: id, name: id, type: 'stock', sector: 'A', quantity: 10, avgPrice: 100, currentPrice: 100, previousClose: null, priceAt: null, ...more });
const { target } = MIXES.balanced;

test('money is written the Indian way', () => {
  assert.equal(rupees(1234567), '₹12,34,567');
  assert.equal(rupees(-0.2), '₹0');
  assert.equal(short(1250000), '₹12.5 lakh');
  assert.equal(short(50000000), '₹5 crore');
  assert.equal(short(9999999), '₹1 crore');
  assert.equal(short(10000000), '₹1 crore');
  assert.equal(change(-500), '−₹500');
  assert.equal(percent(-3.14), '−3.1%');
});

test('today counts only holdings with an earlier price', () => {
  const t = totals([h('a', { currentPrice: 110, previousClose: 100 }), h('b', { currentPrice: 500 })], 50);
  assert.equal(t.total, 6150);
  assert.equal(t.today, 100);
  assert.equal(t.todayPercent, 10);
  assert.equal(t.todayCount, 1);
  assert.equal(totals([h('b')]).today, null);
});

test('the mix adds up to 100, with cash and currency in it', () => {
  const rows = mix(SAMPLE_HOLDINGS, SAMPLE_CASH, target);
  assert.ok(Math.abs(rows.reduce((s, r) => s + r.percent, 0) - 100) < 1e-9);
  assert.ok(Math.abs(rows.reduce((s, r) => s + r.move, 0)) < 1e-6);
  assert.ok(rows.some((r) => r.type === 'forex'));
});

test('every target mix adds up to 100', () => {
  for (const m of Object.values(MIXES)) assert.equal(Object.values(m.target).reduce((a, b) => a + b), 100);
});

test('checks fail just past the limit, not on it', () => {
  const check = (list, cash, id) => runChecks(list, cash, target, []).find((c) => c.id === id).ok;
  assert.equal(check([h('a')], 3000, 'holding'), true);
  assert.equal(check([h('a')], 2990, 'holding'), false);
  assert.equal(check([h('c', { type: 'crypto' })], 1000, 'crypto'), false);
  assert.equal(runChecks([], 0, target, []).length, 8);
});

test('buying averages the price and selling does not', () => {
  const list = [h('a')];
  const bought = trade(list, 2000, 'a', 'buy', 10, 200);
  assert.equal(bought.cash, 0);
  assert.equal(bought.holdings[0].avgPrice, 150);
  assert.equal(trade(list, 1999, 'a', 'buy', 10, 200), null);
  const sold = trade(list, 0, 'a', 'sell', 4, 200);
  assert.equal(sold.holdings[0].avgPrice, 100);
  assert.equal(sold.cash, 800);
  assert.equal(trade(list, 0, 'a', 'sell', 11, 200), null);
  assert.equal(trade(list, 0, 'a', 'sell', 10, 200).holdings.length, 0);
});

test('paying the needed amount reaches the goal exactly', () => {
  const goal = { target: 1000000, saved: 100000, growth: 10 };
  const pay = needed(goal, 60);
  assert.ok(Math.abs(grow(100000, pay, 10, 60).at(-1) - 1000000) < 0.01);
  assert.equal(needed({ ...goal, saved: 2000000 }, 60), 0);
  assert.equal(needed({ target: 1200, saved: 0, growth: 0 }, 12), 100);
});

test('a goal whose date has passed does not break', () => {
  const g = checkGoal({ target: 100, saved: 10, monthly: 5, by: '2020-01-01', growth: 8 });
  assert.equal(g.months, 0);
  assert.equal(g.onPace, false);
});

test('the example has goals both on pace and behind', () => {
  const results = sampleGoals().map((g) => checkGoal(g).onPace);
  assert.ok(results.includes(true) && results.includes(false));
});

test('questions reach the right answer', () => {
  const goals = sampleGoals().map((g) => checkGoal(g));
  const facts = { holdings: SAMPLE_HOLDINGS, totals: totals(SAMPLE_HOLDINGS, SAMPLE_CASH), mix: mix(SAMPLE_HOLDINGS, SAMPLE_CASH, target), checks: runChecks(SAMPLE_HOLDINGS, SAMPLE_CASH, target, goals), goals };
  for (const q of QUESTIONS) assert.ok(answer(q, facts).lines?.length !== 0 && !answer(q, facts).text.startsWith('I can only'), q);
  assert.match(answer('tell me about TCS', facts).text, /^Tata Consultancy/);
  assert.match(answer('What are my portfolio risks?', facts).text, /checks/);
  assert.match(answer('which film should I watch', facts).text, /^I can only/);
});

test('names cannot become spreadsheet formulas', () => {
  assert.match(toCsv([h('=1+1', { name: 'A, B' })]), /\n'=1\+1,"A, B",/);
});

test('data from the earlier design is carried over', () => {
  const old = { _version: 2, holdings: [{ id: 'x', symbol: 'NIFTY-ETF', name: 'N', type: 'etf', sector: 'Index', quantity: 1, avgPrice: 2, currentPrice: 3 }], cashBalance: 9, goals: [{ id: 'g', name: 'G', targetAmount: 5, currentAmount: 1, monthlyContribution: 1, targetDate: '2030-01-01', expectedReturn: 8 }], settings: { riskProfile: 'aggressive' }, tradeHistory: [] };
  const data = read({ getItem: () => JSON.stringify(old) });
  assert.deepEqual(data, fromVersion2(old));
  assert.equal(data.holdings[0].symbol, 'NIFTYBEES.NS');
  assert.equal(data.plan, 'growth');
  assert.equal(read({ getItem: () => 'not json' }), null);
});
