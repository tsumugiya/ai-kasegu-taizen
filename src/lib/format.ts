import type { Currency, Fx, Price } from './types';

const trim = (n: number) => String(Number(n.toFixed(n < 10 ? 1 : 0)));
export function yen(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e8) return `${trim(n / 1e8)}億円`;
  if (a >= 1e4) return `${Number((n / 1e4).toFixed(a >= 1e6 ? 0 : 1)).toLocaleString('ja-JP')}万円`;
  return `${Math.round(n).toLocaleString('ja-JP')}円`;
}
export const yenExact = (n: number) => `${Math.round(n).toLocaleString('ja-JP')}円`;

const SYMBOL: Record<string, string> = { JPY: '¥', USD: '$', EUR: '€', GBP: '£', CNY: '元', INR: '₹', AUD: 'A$' };
export function money(n: number, c: Currency): string {
  if (c === 'JPY') return yen(n);
  const v = n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return c === 'CNY' ? `${v}元` : `${SYMBOL[c]}${v}`;
}
export const toYen = (n: number, c: Currency, fx: Fx) => n * (fx.rates as Record<string, number>)[c]!;

export function range(min: number, max: number | null, c: Currency): string {
  if (max === null) return `${money(min, c)}〜`;
  if (min === max) return money(min, c);
  if (c === 'JPY') {
    const [a, b] = [yen(min), yen(max)];
    return a.endsWith('万円') && b.endsWith('万円') ? `${a.slice(0, -2)}万〜${b}` : `${a}〜${b}`;
  }
  return `${money(min, c)}〜${money(max, c)}`;
}
const UNIT: Record<Price['unit'], string> = { month: '月', project: '1件', hour: '時給', person: '1名', item: '1本', minute: '1分', rate: '' };
export const unitLabel = (u: Price['unit']) => UNIT[u];
export function priceText(p: Price | null): string {
  if (!p) return '不明';
  if (p.unit === 'rate') return `最大${p.min}%`;
  return range(p.min, p.max, p.currency);
}
export function priceYenText(p: Price | null, fx: Fx): string | null {
  if (!p || p.currency === 'JPY' || p.unit === 'rate') return null;
  return `約${range(toYen(p.min, p.currency, fx), p.max === null ? null : toYen(p.max, p.currency, fx), 'JPY')}`;
}
