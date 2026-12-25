import type { RangeRow } from '@/components/islands/RangeChart';
import { fx, pricing } from './data';
import { range, toYen, yen } from './format';
import type { PricingItem } from './types';

const TAX = { included: '税込', excluded: '税抜', exempt: '免税事業者', unknown: '' } as const;
const dots = (i: PricingItem) =>
  i.plans.flatMap((p) => {
    const a = { label: p.max !== null && p.max !== p.min ? `${p.name}（下限）` : p.name, yen: toYen(p.min, i.currency, fx) };
    return p.max !== null && p.max !== p.min ? [a, { label: `${p.name}（上限）`, yen: toYen(p.max, i.currency, fx) }] : [a];
  });
export function toRow(i: PricingItem, extra: Partial<RangeRow> = {}): RangeRow {
  const d = dots(i);
  const vals = d.map((x) => x.yen);
  const max = Math.max(...vals);
  return {
    id: i.id, name: i.provider, min: Math.min(...vals), max,
    open: i.plans.some((p) => p.max === null && toYen(p.min, i.currency, fx) === max),
    dots: d,
    native: i.plans.map((p) => `${p.name} ${range(p.min, p.max, i.currency)}`).join(' / ') + (TAX[i.tax] ? `（${TAX[i.tax]}）` : ''),
    note: [i.note, i.min_term && `最低期間: ${i.min_term}`].filter(Boolean).join(' '),
    url: i.sources[0]!.url, evidence: i.sources[0]!.evidence, ...extra,
  };
}
const byMin = (a: RangeRow, b: RangeRow) => a.min - b.min || a.max - b.max;
const rows = (group: string, f: (i: PricingItem) => boolean) => pricing[group]!.filter(f).map((i) => toRow(i)).sort(byMin);

/** 契約時間が公開されているプランだけ「月額÷時間」にする */
function hourlyRow(i: PricingItem): RangeRow | null {
  const plans = i.plans.filter((p) => p.hours);
  if (!plans.length || i.unit !== 'month' || i.currency !== 'JPY') return null;
  const d = plans.map((p) => ({ label: `${p.name}（月${p.hours}時間）`, yen: p.min / p.hours! }));
  const v = d.map((x) => x.yen);
  return { ...toRow(i), min: Math.min(...v), max: Math.max(...v), open: false, dots: d, native: d.map((x) => `${x.label} ${yen(x.yen)}/時`).join(' / '), note: '月額を契約上の時間または上限時間で割った計算値。', series: 1 };
}

export const chartData = () => ({
  advisory: rows('jp-advisory', () => true),
  // 1,000万円を超えるプランは軸を押しつぶすため、表とグラフの対象から外す（画面にも明記）
  projects: pricing['jp-projects']!.filter((i) => i.segment !== 'training').map((i) => toRow({ ...i, plans: i.plans.filter((p) => (p.max ?? p.min) <= 10_000_000) })).sort(byMin),
  training: rows('jp-projects', (i) => i.segment === 'training' && i.unit === 'person'),
  agency: rows('global-agency', (i) => i.unit === 'month'),
  caio: rows('global-caio', () => true),
  mvp: rows('global-mvp', () => true),
  hourly: [
    ...pricing['platforms']!.filter((i) => i.unit === 'hour').map((i) => toRow(i, { series: 2 })),
    ...pricing['jp-advisory']!.map(hourlyRow).filter((r) => r !== null),
  ].sort(byMin),
  gap: [
    ...pricing['platforms']!.filter((i) => i.unit === 'project' && /Dify/.test(i.provider)).map((i) => toRow(i, { series: 2, name: i.provider.replace('ココナラ: ', '出品: ') })),
    ...pricing['jp-projects']!.filter((i) => ['autonote', 'dec-build', 'fyve-build'].includes(i.id)).map((i) => toRow({ ...i, plans: i.plans.filter((p) => !/診断|お試し|AIシステム/.test(p.name)) }, { series: 1 })),
  ].sort(byMin),
  countryProject: rows('countries', (i) => i.unit === 'project'),
  countryHour: rows('countries', (i) => i.unit === 'hour'),
});
