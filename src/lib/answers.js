import { changePercent, change, percent, price, quantity, rupees, short, ticker, monthYear } from './format.js';
import { gainPercent, spent, worth } from './portfolio.js';

export const QUESTIONS = ['How am I doing?', 'What should I look at?', 'Which one did worst?', 'Am I on pace for my goals?', 'How is my money split?'];

/**
 * Matches a question to one of a few fixed answers, each worked out from the holdings.
 * There is no language model here, and the page says so.
 */
export function answer(question, { holdings, totals, checks, mix, goals }) {
  const q = ` ${question.toLowerCase().replace(/[^\p{L}\p{N}/ ]/gu, ' ').replace(/\s+/g, ' ')} `;
  const has = (...words) => words.some((w) => q.includes(` ${w}`));
  if (!holdings.length) return { text: 'There is nothing to look at yet. Add a holding first.', go: 'holdings' };

  const words = (h) => [ticker(h.symbol).toLowerCase(), h.name.toLowerCase(), h.name.toLowerCase().split(' ')[0]].filter((w) => w.length > 2 && !['nippon'].includes(w));
  const one = holdings.find((h) => words(h).some((w) => q.includes(` ${w} `)));
  if (one) {
    return {
      text: `${one.name} is worth ${rupees(worth(one))}, ${percent((worth(one) / totals.total) * 100)} of everything you have.`,
      lines: [
        ['You own', `${quantity(one.quantity)} at ${price(one.avgPrice)} each`],
        [one.priceAt ? 'Price now' : 'Last price, not live', price(one.currentPrice)],
        ['Since you bought', `${change(worth(one) - spent(one))} (${changePercent(gainPercent(one))})`],
      ],
      go: 'holdings',
    };
  }
  if (has('goal', 'pace', 'retire', 'house', 'saving')) {
    if (!goals.length) return { text: 'You have not set a goal yet.', go: 'goals' };
    const late = goals.filter((g) => !g.onPace);
    return {
      text: late.length ? `${late.length} of your ${goals.length} goals ${late.length > 1 ? 'are' : 'is'} behind.` : `Yes. All ${goals.length} goals are on pace.`,
      lines: goals.map((g) => [g.name, g.onPace ? `On pace for ${monthYear(g.by)}` : g.months ? `Needs ${rupees(g.needed)} a month, you put in ${rupees(g.monthly)}` : 'The date has passed']),
      go: 'goals',
    };
  }
  if (has('look at', 'risk', 'problem', 'wrong', 'worry', 'check', 'danger', 'fix')) {
    const failed = checks.filter((c) => !c.ok);
    return {
      text: failed.length ? `${failed.length} of ${checks.length} checks need a look.` : `Nothing stands out. All ${checks.length} checks pass.`,
      lines: failed.map((c) => [c.title, `${c.now}. ${c.limit}.`]),
      go: 'checks',
    };
  }
  if (has('worst', 'loser', 'losing', 'lost', 'down', 'best', 'winner', 'top', 'gainer')) {
    const best = has('best', 'winner', 'top', 'gainer');
    const list = [...holdings].sort((a, b) => (best ? -1 : 1) * (gainPercent(a) - gainPercent(b))).slice(0, 3);
    return {
      text: `${list[0].name} did ${best ? 'best' : 'worst'}: ${changePercent(gainPercent(list[0]))} since you bought it.`,
      lines: list.map((h) => [h.name, `${change(worth(h) - spent(h))} (${changePercent(gainPercent(h))})`]),
      go: 'holdings',
    };
  }
  if (has('split', 'mix', 'allocation', 'divers', 'balance', 'crypto', 'stocks', 'cash', 'sector')) {
    const top = [...mix].sort((a, b) => b.value - a.value);
    return { text: `${top[0].name} make up the biggest part, at ${percent(top[0].percent, 0)}.`.replace('Cash make', 'Cash makes').replace('Crypto make ', 'Crypto makes ').replace('currency make', 'currency makes'), lines: top.map((m) => [m.name, `${percent(m.percent, 0)}, ${rupees(m.value)}`]), go: 'checks' };
  }
  if (has('doing', 'summary', 'overview', 'worth', 'portfolio', 'total', 'gain', 'profit', 'today', 'how much')) {
    return {
      text: `You have ${short(totals.total)}. Your investments are ${totals.gain >= 0 ? 'up' : 'down'} ${rupees(Math.abs(totals.gain))} on what you paid (${changePercent(totals.gainPercent)}).`,
      lines: [
        ['Investments', rupees(totals.invested)],
        ['Cash', rupees(totals.cash)],
        ...(totals.today === null ? [] : [['Since yesterday', `${change(totals.today)} (${changePercent(totals.todayPercent)})`]]),
        ['Checks passed', `${checks.filter((c) => c.ok).length} of ${checks.length}`],
      ],
      go: 'overview',
    };
  }
  return { text: 'I can only answer a few things: how you are doing, what to look at, your best and worst holdings, your mix, your goals, or one holding by name.' };
}
