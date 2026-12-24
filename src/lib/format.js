const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const signed = (n, text) => (n < 0 ? `−${text}` : text);

/** ₹12,34,567 */
export const rupees = (n) => signed(Math.round(n), `₹${whole.format(Math.abs(Math.round(n)))}`);
/** ₹2,474.90, for a single price */
export const price = (n) => signed(n, `₹${exact.format(Math.abs(n))}`);
/** ₹12.35 lakh, for headlines and chart axes */
export function short(n) {
  const a = Math.abs(n);
  if (a >= 9995000) return signed(n, `₹${trim(a / 1e7)} crore`);
  if (a >= 99950) return signed(n, `₹${trim(a / 1e5)} lakh`);
  return rupees(n);
}
const trim = (n) => n.toFixed(n >= 100 ? 0 : n >= 10 ? 1 : 2).replace(/\.0+$|(\.\d)0$/, '$1');
export const change = (n) => (n > 0 ? '+' : '') + rupees(n);
export const percent = (n, digits = 1) => `${n < 0 ? '−' : ''}${Math.abs(n).toFixed(digits)}%`;
export const changePercent = (n) => (n > 0 ? '+' : '') + percent(n);
export const quantity = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 6 }).format(n);
export const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
export const monthYear = (iso) => new Date(iso).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
export const ticker = (symbol) => symbol.replace('.NS', '');
