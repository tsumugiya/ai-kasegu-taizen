import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceDot, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';
import { Box, Handshake, Info, Radar, Rocket, RotateCcw, TriangleAlert, Workflow } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { SliderField } from '../ui/field';
import { useWidth } from './RangeChart';
import { replaceUrl, trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { yen, yenExact } from '@/lib/format';
import { simulate, type Inputs } from '@/lib/simulate';

interface Preset { id: string; name: string; icon: typeof Box; unit: string; priceLabel: string; leadLabel: string; recurring: boolean; basis: string; priceMax: number; priceStep: number; countMax: number; values: Inputs }
const PRESETS: Preset[] = [
  { id: 'partner', name: 'AI導入伴走・顧問', icon: Handshake, unit: '社', priceLabel: '月額の顧問料', leadLabel: '商談', recurring: true, basis: '単価は国内の公開価格（月3万〜35万円に多い）の中から置いた仮の値です。', priceMax: 1200000, priceStep: 10000, countMax: 20, values: { price: 100000, count: 4, variable: 5000, fixed: 30000, hoursPer: 10, baseHours: 10, rate: 25, leadHours: 2, months: 8, capacity: 80 } },
  { id: 'automation', name: '業務自動化の受託', icon: Workflow, unit: '件', priceLabel: '1件の受託料', leadLabel: '商談', recurring: false, basis: '単価は国内の公開価格（1件13万〜60万円）の中から置いた仮の値です。', priceMax: 3000000, priceStep: 10000, countMax: 12, values: { price: 300000, count: 2, variable: 20000, fixed: 30000, hoursPer: 30, baseHours: 10, rate: 25, leadHours: 2, months: 1, capacity: 100 } },
  { id: 'mvp', name: 'AI駆動MVP開発', icon: Rocket, unit: '件', priceLabel: '1件の開発費', leadLabel: '商談', recurring: false, basis: '単価は公開価格（試作15万円〜、海外の短期MVPは約29万円〜）を参考にした仮の値です。', priceMax: 8000000, priceStep: 50000, countMax: 6, values: { price: 800000, count: 1, variable: 60000, fixed: 50000, hoursPer: 80, baseHours: 10, rate: 20, leadHours: 3, months: 1, capacity: 140 } },
  { id: 'saas', name: 'マイクロSaaS', icon: Box, unit: '人', priceLabel: '1人の月額', leadLabel: '無料登録', recurring: true, basis: '仮の値です。AI分野で月$1,000以上に届いたのは11.5%という集計があります。', priceMax: 30000, priceStep: 100, countMax: 500, values: { price: 1500, count: 40, variable: 200, fixed: 15000, hoursPer: 0.1, baseHours: 40, rate: 4, leadHours: 0, months: 6, capacity: 60 } },
  { id: 'geo', name: 'GEO・AEO支援', icon: Radar, unit: '社', priceLabel: '月額の支援料', leadLabel: '商談', recurring: true, basis: '単価は国内の公開例（月10万円）から置いた仮の値です。', priceMax: 1000000, priceStep: 10000, countMax: 15, values: { price: 100000, count: 3, variable: 10000, fixed: 30000, hoursPer: 12, baseHours: 10, rate: 20, leadHours: 2, months: 6, capacity: 80 } },
];
const KEYS = ['price', 'count', 'variable', 'fixed', 'hoursPer', 'baseHours', 'rate', 'leadHours', 'months', 'capacity'] as const;
const hrs = (n: number) => `${Number(n.toFixed(1)).toLocaleString('ja-JP')}時間`;

export const Disclaimer = ({ className }: { className?: string }) => (
  <p className={cn('flex items-start gap-2 text-sm font-bold text-ink-2', className)}><Info className="mt-0.5 size-4 text-warn" aria-hidden />※入力値による試算です。収益を保証するものではありません。</p>
);

export default function Simulator() {
  const [pid, setPid] = useState('partner');
  const [v, setV] = useState<Inputs>(PRESETS[0]!.values);
  const [ready, setReady] = useState(false);
  const p = PRESETS.find((x) => x.id === pid)!;
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const found = PRESETS.find((x) => x.id === q.get('p'));
    if (found) {
      const next = { ...found.values };
      for (const k of KEYS) { const raw = q.get(k); const n = Number(raw); if (raw !== null && Number.isFinite(n) && n >= 0) next[k] = n; }
      next.rate = Math.min(100, Math.max(1, next.rate)); next.months = Math.min(24, Math.max(1, next.months));
      next.price = Math.min(found.priceMax, next.price); next.count = Math.min(found.countMax, Math.round(next.count));
      setPid(found.id); setV(next);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams();
    if (pid !== 'partner') q.set('p', pid);
    for (const k of KEYS) if (v[k] !== p.values[k]) { q.set('p', pid); q.set(k, String(v[k])); }
    replaceUrl(`${location.pathname}${q.size ? `?${q}` : ''}`);
  }, [v, pid, ready, p]);
  const set = (k: keyof Inputs) => (n: number) => setV((o) => ({ ...o, [k]: n }));
  const r = useMemo(() => simulate(v), [v]);
  const over = r.hours > v.capacity;
  const countStep = p.countMax > 100 ? 5 : 1;

  return (
    <div>
      <div role="group" aria-label="稼ぎ方の型" className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-5 md:px-0">
        {PRESETS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === pid} onClick={() => { if (x.id !== pid) trackEvent('simulator_preset', { preset: x.id }); setPid(x.id); setV(x.values); }}
            className={cn('flex w-36 shrink-0 flex-col items-start gap-3 rounded-xl border p-4 text-left text-sm font-bold transition-colors md:w-auto', x.id === pid ? 'border-brand bg-brand-soft text-ink ring-1 ring-brand ring-inset [&>svg]:text-brand-ink' : 'border-line bg-surface text-ink-2 shadow-card hover:border-line-strong hover:text-ink [&>svg]:text-ink-3')}>
            <x.icon className="size-5" aria-hidden /><span className="jp-break">{x.name}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr]">
        <Card className="order-2 p-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">条件を動かす</h2><Button variant="ghost" size="sm" onClick={() => setV(p.values)}><RotateCcw aria-hidden />初期値に戻す</Button></div>
          <p className="mt-1 mb-5 text-xs text-ink-3">{p.basis}</p>
          <div className="space-y-5">
            <SliderField label={p.priceLabel} value={v.price} min={p.priceStep} max={p.priceMax} step={p.priceStep} display={yenExact(v.price)} onChange={set('price')} />
            <SliderField label={p.recurring ? '契約中の数' : '1か月の件数'} value={v.count} min={0} max={p.countMax} step={countStep} display={`${v.count}${p.unit}`} onChange={set('count')} />
            <SliderField label={`1${p.unit}あたりの原価・API代`} value={v.variable} min={0} max={Math.max(p.values.variable * 10, 1000)} step={p.priceStep < 1000 ? 50 : 1000} display={yenExact(v.variable)} onChange={set('variable')} />
            <SliderField label="毎月の固定費" hint="ツール代、サーバー代、広告費など" value={v.fixed} min={0} max={300000} step={5000} display={yenExact(v.fixed)} onChange={set('fixed')} />
            <SliderField label={`1${p.unit}にかける時間（月）`} value={v.hoursPer} min={0} max={pid === 'mvp' ? 200 : pid === 'saas' ? 2 : 80} step={pid === 'saas' ? 0.1 : 1} display={hrs(v.hoursPer)} onChange={set('hoursPer')} />
            <SliderField label={pid === 'saas' ? '開発・集客の時間（月）' : '事務・学習などの時間（月）'} value={v.baseHours} min={0} max={160} step={1} display={hrs(v.baseHours)} onChange={set('baseHours')} />
            <SliderField label={`${p.leadLabel}からの成約率`} value={v.rate} min={1} max={100} step={1} display={`${v.rate}%`} onChange={set('rate')} hint={r.leads > 0 ? `この数を保つには、月に約${Math.ceil(r.leads).toLocaleString('ja-JP')}件の${p.leadLabel}が必要です` : undefined} />
            {v.leadHours > 0 || p.values.leadHours > 0 ? <SliderField label="商談1件にかける時間" value={v.leadHours} min={0} max={10} step={0.5} display={hrs(v.leadHours)} onChange={set('leadHours')} /> : null}
            {p.recurring && <SliderField label="平均の継続月数" value={v.months} min={1} max={24} step={1} display={`${v.months}か月`} onChange={set('months')} />}
            <SliderField label="月に使える時間" value={v.capacity} min={10} max={240} step={5} display={hrs(v.capacity)} onChange={set('capacity')} />
          </div>
        </Card>

        <div className="order-1 space-y-6 lg:col-start-2">
          <Card className="edge overflow-hidden">
            <div className="flex flex-wrap gap-x-10 gap-y-4 p-6 md:p-8" aria-live="polite">
              <div><p className="text-sm font-bold text-ink-3">1か月の利益（税金の前）</p><p className={cn('num mt-1 text-5xl leading-none font-semibold tracking-tight md:text-7xl', r.profit < 0 ? 'text-danger' : 'text-ink')}>{yen(r.profit)}</p></div>
              <div className="sm:ml-auto sm:text-right"><p className="text-sm font-bold text-ink-3">実効時給</p><p className={cn('num mt-1 text-3xl font-semibold tracking-tight md:text-4xl', (r.hourly ?? 0) < 0 ? 'text-danger' : 'text-brand-ink')}>{r.hourly === null ? '—' : yenExact(r.hourly)}</p></div>
            </div>
            <dl className="grid grid-cols-2 border-t border-line sm:grid-cols-4">
              {[['月商', yen(r.revenue)], ['粗利', yen(r.gross)], ['利益率', r.margin === null ? '—' : `${Math.round(r.margin * 100)}%`], ['損益分岐', r.breakeven === null ? '届かない' : `${r.breakeven}${p.unit}`]].map(([k, x], i) => (
                <div key={k} className={cn('border-line px-6 py-4', i % 2 === 1 && 'border-l', i > 1 && 'border-t sm:border-t-0', i === 2 && 'sm:border-l')}><dt className="text-xs font-bold text-ink-3">{k}</dt><dd className="num text-2xl font-semibold tracking-tight text-ink">{x}</dd></div>
              ))}
            </dl>
            <Disclaimer className="border-t border-line bg-sunken px-6 py-3" />
          </Card>
          {over && (
            <p role="status" className="flex items-start gap-2 rounded-2xl border border-danger/50 bg-surface p-4 text-sm font-bold text-ink"><TriangleAlert className="mt-0.5 size-4 text-danger" aria-hidden />必要な時間は{hrs(r.hours)}で、使える{hrs(v.capacity)}を超えています。数を減らすか、1{p.unit}の時間を短くする工夫が要ります。</p>
          )}
        </div>
        <div className="order-3 space-y-6 lg:col-start-2">
          <Card className="p-5 md:p-7">
            <h3 className="font-extrabold">何{p.unit}から黒字になるか</h3>
            <BreakevenChart v={v} unit={p.unit} max={p.countMax} breakeven={r.breakeven} />
          </Card>
          <Card className="p-5 md:p-7">
            <h3 className="font-extrabold">売上の行き先</h3>
            <BreakdownChart revenue={r.revenue} variable={v.variable * v.count} fixed={v.fixed} profit={r.profit} />
            <p className="mt-3 text-sm">合計 <b className="num text-ink">{hrs(r.hours)}</b>（作業 {hrs(v.hoursPer * v.count)}、{p.leadLabel} {hrs(r.leadHours)}、その他 {hrs(v.baseHours)}）</p>
          </Card>
        </div>
      </div>
      {/* 画面を下へ動かしても、結果と免責が必ず見えるようにする */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[3] border-t border-line glass px-5 py-2 md:bottom-0 md:flex md:items-center md:justify-center md:gap-10 md:py-3">
        <p className="flex items-baseline justify-between gap-3 text-xs text-ink-3">利益<b className={cn('num text-base', r.profit < 0 ? 'text-danger' : 'text-ink')}>{yen(r.profit)}</b>時給<b className="num text-base text-ink">{r.hourly === null ? '—' : yenExact(r.hourly)}</b></p>
        <p className="flex items-center gap-1.5 text-[0.68rem] font-bold text-ink-2 md:text-sm"><Info className="size-3.5 text-warn md:size-4" aria-hidden />※入力値による試算です。収益を保証するものではありません。</p>
      </div>
    </div>
  );
}

const tick = { fontSize: 12, fill: 'var(--app-ink-2)' };
function BreakevenChart({ v, unit, max, breakeven }: { v: Inputs; unit: string; max: number; breakeven: number | null }) {
  const { ref, width } = useWidth();
  const top = Math.min(max, Math.max(Math.ceil(v.count * 1.6), Math.ceil((breakeven ?? 0) * 1.6), 4));
  const n = Math.min(top, 24);
  const data = Array.from({ length: n + 1 }, (_, i) => { const c = (top / n) * i; return { c, revenue: v.price * c, cost: v.fixed + v.variable * c }; });
  return (
    <>
      <ul className="mt-2 flex gap-5 text-sm"><li className="flex items-center gap-2"><span className="h-0 w-6 border-t-[3px] border-(--chart-1)" />売上</li><li className="flex items-center gap-2"><span className="h-0 w-6 border-t-[3px] border-dashed border-(--chart-cost)" />原価と固定費</li></ul>
      <div ref={ref} className="mt-3 h-64" role="img" aria-label={`売上と費用の折れ線グラフ。${breakeven === null ? 'この条件では黒字になりません' : `${breakeven}${unit}で黒字になります`}`}>
        {width > 0 && (
          <LineChart width={width} height={256} data={data} margin={{ top: 22, right: 22, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="c" type="number" domain={[0, top]} tick={tick} axisLine={false} tickLine={false} tickFormatter={(c: number) => `${Number(c.toFixed(1))}${unit}`} allowDecimals={false} />
            <YAxis tick={tick} width={58} axisLine={false} tickLine={false} tickFormatter={(x: number) => (x === 0 ? '0' : yen(x))} />
            <Tooltip isAnimationActive={false} cursor={{ stroke: 'var(--app-ink-3)' }} content={({ active, payload }) => {
              const d = active ? (payload?.[0]?.payload as (typeof data)[number] | undefined) : undefined;
              return d ? <div className="rounded-xl border border-line-strong bg-surface p-3 text-sm shadow-lift"><b className="text-ink">{Number(d.c.toFixed(1))}{unit}</b><p>売上 {yen(d.revenue)}</p><p>費用 {yen(d.cost)}</p><p className="font-bold text-ink">差 {yen(d.revenue - d.cost)}</p></div> : null;
            }} />
            <ReferenceLine x={Math.min(v.count, top)} stroke="var(--app-ink-3)" strokeDasharray="3 4" label={{ value: '現在', position: 'top', fontSize: 11, fontWeight: 700, fill: 'var(--app-ink)' }} />
            <Line dataKey="cost" stroke="var(--chart-cost)" strokeWidth={2.5} strokeDasharray="7 5" dot={false} isAnimationActive={false} />
            <Line dataKey="revenue" stroke="var(--chart-1)" strokeWidth={3} dot={false} isAnimationActive={false} />
            {breakeven !== null && breakeven <= top && <ReferenceDot x={breakeven} y={v.price * breakeven} r={6} fill="var(--app-ink)" stroke="var(--app-surface)" strokeWidth={2} />}
          </LineChart>
        )}
      </div>
    </>
  );
}
function BreakdownChart({ revenue, variable, fixed, profit }: { revenue: number; variable: number; fixed: number; profit: number }) {
  const { ref, width } = useWidth();
  const data = [{ k: '月商', n: revenue, c: 'var(--chart-muted)' }, { k: '原価・API代', n: variable, c: 'var(--chart-cost)' }, { k: '固定費', n: fixed, c: 'var(--chart-cost)' }, { k: '利益', n: profit, c: profit < 0 ? 'var(--app-danger)' : 'var(--chart-1)' }];
  return (
    <div ref={ref} className="mt-3 h-44" role="img" aria-label={data.map((d) => `${d.k} ${yen(d.n)}`).join('、')}>
      {width > 0 && (
        <BarChart width={width} height={176} data={data} layout="vertical" margin={{ top: 0, right: 76, bottom: 0, left: 0 }}>
          <XAxis type="number" hide domain={[(m: number) => Math.min(0, m * 1.4), 'dataMax']} />
          <YAxis type="category" dataKey="k" width={92} axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: 'var(--app-ink)' }} />
          <Bar dataKey="n" barSize={18} radius={4} isAnimationActive={false}>
            {data.map((d) => <Cell key={d.k} fill={d.c} />)}
            <LabelList dataKey="n" position="right" formatter={(x: unknown) => yen(Number(x))} style={{ fontSize: 12, fontWeight: 700, fill: 'var(--app-ink)' }} />
          </Bar>
        </BarChart>
      )}
    </div>
  );
}
