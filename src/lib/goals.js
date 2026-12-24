const MONTH = (365.25 / 12) * 24 * 3600 * 1000;

export const monthsUntil = (by, now = Date.now()) => Math.max(0, Math.round((new Date(by) - now) / MONTH));
const monthly = (yearly) => (1 + yearly / 100) ** (1 / 12) - 1;

/** Savings after each month: growth on what is there, then this month's payment. */
export function grow(saved, payment, yearly, months) {
  const rate = monthly(yearly);
  const points = [saved];
  for (let i = 0; i < months; i++) points.push(points.at(-1) * (1 + rate) + payment);
  return points;
}

export function needed(goal, months) {
  const rate = monthly(goal.growth);
  const gap = goal.target - goal.saved * (1 + rate) ** months;
  if (gap <= 0) return 0;
  if (months === 0) return Infinity;
  return rate === 0 ? gap / months : (gap * rate) / ((1 + rate) ** months - 1);
}

export function checkGoal(goal, now) {
  const months = monthsUntil(goal.by, now);
  const line = grow(goal.saved, goal.monthly, goal.growth, months);
  const end = line.at(-1);
  // Half a percent short is rounding, not a problem to warn about
  return { ...goal, months, line, end, onPace: end >= goal.target * 0.995, needed: needed(goal, months), percent: Math.min(100, (goal.saved / goal.target) * 100) };
}
