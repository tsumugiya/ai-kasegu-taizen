import { useEffect, useRef, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ReferenceArea, Tooltip, XAxis, YAxis } from 'recharts';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { EvidenceBadge } from '../ui/badge';
import { yen } from '@/lib/format';
import type { Evidence } from '@/lib/types';

export interface RangeRow {
  id: string;
  name: string;
  /** 円に換算した値 */
  min: number;
  max: number;
  /** 上限の記載がない（〜から） */
  open: boolean;
  dots: { label: string; yen: number }[];
  native: string;
  note: string;
  url: string;
  evidence: Evidence;
  series?: 1 | 2;
}
interface Band { from: number; to: number; label: string }

/** 表示幅を測る。測れるまでは描かないので、幅0の描画は起きない。 */
export function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setWidth(Math.floor(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

/** 1・2・5 の倍数のうち、いちばん近い区切りのよい目盛り幅 */
const niceStep = (x: number) => {
  const p = 10 ** Math.floor(Math.log10(x));
  return p * ([1, 2, 2.5, 5, 10].find((m) => m * p >= x) ?? 10);
};
/** 半角を約半分の幅として数え、区切りのよい場所で2行に分ける */
const size = (s: string) => [...s].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.58 : 1), 0);
const fit = (s: string, n: number) => {
  let end = s.length;
  while (size(s.slice(0, end)) > n) end--;
  return end;
};
const wrapName = (s: string, n: number) => {
  if (size(s) <= n) return [s];
  const end = fit(s, n);
  let at = end;
  for (let i = end; i > 2; i--) if (s[i] === '（' || s[i] === ' ' || s[i - 1] === ' ') { at = i; break; }
  const rest = s.slice(at).trim();
  return [s.slice(0, at).trim(), size(rest) > n ? `${rest.slice(0, fit(rest, n - 1))}…` : rest];
};

export function RangeChart({ rows, bands, label, legend }: { rows: RangeRow[]; bands?: Band[]; label: string; legend?: [string, string] }) {
  const { ref, width } = useWidth();
  const narrow = width < 560;
  const axis = narrow ? 112 : 190;
  const raw = Math.max(...rows.map((r) => r.max)) * 1.12;
  const unit = niceStep(raw / (narrow ? 3 : 6));
  const top = Math.ceil(raw / unit) * unit;
  const ticks = Array.from({ length: Math.round(top / unit) + 1 }, (_, i) => i * unit);
  const step = narrow ? 48 : 40;
  const data = rows.map((r) => ({ ...r, span: [r.min, r.max] as [number, number] }));

  const shape = (p: { x?: number; y?: number; width?: number; height?: number; payload?: (typeof data)[number] }) => {
    const { x = 0, y = 0, width: w = 0, height: h = 0, payload } = p;
    if (!payload) return <g />;
    const mid = y + h / 2;
    const color = `var(--chart-${payload.series ?? 1})`;
    const end = `var(--chart-${payload.series ?? 1}-end)`;
    const scale = payload.max > payload.min ? w / (payload.max - payload.min) : 0;
    const id = `fade-${payload.id}`;
    return (
      <g>
        {w > 0 && (<>
          <defs><linearGradient id={`bar-${payload.id}`}><stop offset="0" stopColor={color} /><stop offset="1" stopColor={end} /></linearGradient></defs>
          <rect x={x} y={mid - 4} width={w} height={8} rx={4} fill={`url(#bar-${payload.id})`} />
        </>)}
        {payload.open && (<>
          <defs><linearGradient id={id}><stop offset="0" stopColor={w > 0 ? end : color} stopOpacity="0.7" /><stop offset="1" stopColor={end} stopOpacity="0" /></linearGradient></defs>
          <rect x={x + w} y={mid - 4} width={narrow ? 18 : 34} height={8} fill={`url(#${id})`} />
        </>)}
        {payload.dots.map((d, i) => <circle key={i} cx={x + (d.yen - payload.min) * scale} cy={mid} r={narrow ? 3.75 : 5.5} fill="var(--app-surface)" stroke={`color-mix(in srgb, ${end} ${scale ? Math.round(((d.yen - payload.min) / (payload.max - payload.min)) * 100) : 0}%, ${color})`} strokeWidth={narrow ? 2.25 : 3} />)}
        <text x={x + w + (payload.open ? (narrow ? 22 : 40) : 12)} y={mid} dy="0.35em" fontSize={12.5} fontWeight={700} fill="var(--app-ink)">
          {payload.max > payload.min && !narrow ? `${yen(payload.min)}〜${payload.open ? '' : yen(payload.max)}` : `${yen(payload.max)}${payload.open ? '〜' : ''}`}
        </text>
      </g>
    );
  };

  return (
    <div>
      {legend && (
        <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {legend.map((l, i) => <li key={l} className="flex items-center gap-2"><span className="h-2 w-5 rounded-full" style={{ background: `linear-gradient(90deg, var(--chart-${i + 1}), var(--chart-${i + 1}-end))` }} />{l}</li>)}
        </ul>
      )}
      <div ref={ref} role="img" aria-label={label} style={{ height: rows.length * step + 64 }}>
        {width > 0 && (
          <BarChart width={width} height={rows.length * step + 64} data={data} layout="vertical" margin={{ top: 26, right: narrow ? 46 : 70, bottom: 4, left: 0 }} accessibilityLayer>
            <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
            {bands?.map((b, i) => (
              <ReferenceArea key={b.label} x1={b.from} x2={Math.min(b.to, top)} fill="var(--app-ink)" fillOpacity={i % 2 ? 0.02 : 0.045} ifOverflow="hidden"
                label={narrow && i === 0 ? undefined : { value: b.label, position: narrow && i === bands.length - 1 ? 'insideTopRight' : 'insideTop', dy: -24, fontSize: 11, fontWeight: 700, fill: 'var(--app-ink-2)' }} />
            ))}
            <XAxis type="number" domain={[0, top]} ticks={ticks} interval={0} tickFormatter={(v: number) => (v === 0 ? '0' : narrow ? yen(v).replace(/万円$/, '万') : yen(v))} axisLine={{ stroke: 'var(--app-line-strong)' }} tickLine={false} tick={{ fontSize: 12, fill: 'var(--app-ink-2)' }} />
            <YAxis type="category" dataKey="id" width={axis} axisLine={false} tickLine={false} interval={0}
              tick={(t: { y: number | string; payload: { value: string } }) => {
                const lines = wrapName(rows.find((r) => r.id === t.payload.value)!.name, narrow ? 9.5 : 14);
                return (
                  <text x={0} y={Number(t.y)} fontSize={narrow ? 11 : 13} fontWeight={700} fill="var(--app-ink)">
                    {lines.map((l, i) => <tspan key={i} x={0} dy={i === 0 ? `${0.35 - (lines.length - 1) * 0.6}em` : '1.2em'}>{l}</tspan>)}
                  </text>
                );
              }} />
            <Tooltip cursor={{ fill: 'var(--app-hover)', opacity: 0.7 }} isAnimationActive={false} content={({ active, payload }) => {
              const r = active ? (payload?.[0]?.payload as RangeRow | undefined) : undefined;
              if (!r) return null;
              return (
                <div className="max-w-72 rounded-xl border border-line-strong bg-surface p-4 text-sm shadow-lift">
                  <p className="font-bold text-ink">{r.name}</p>
                  <ul className="mt-2 space-y-1">{r.dots.slice(0, 6).map((d, i) => <li key={i} className="flex justify-between gap-5"><span>{d.label}</span><b className="num text-ink">{yen(d.yen)}</b></li>)}</ul>
                  {r.note && <p className="mt-2 text-xs text-ink-3">{r.note}</p>}
                </div>
              );
            }} />
            <Bar dataKey="span" shape={shape as never} isAnimationActive={false} minPointSize={0} />
          </BarChart>
        )}
      </div>
      <DataTable rows={rows} />
    </div>
  );
}

export function DataTable({ rows }: { rows: RangeRow[] }) {
  return (
    <details className="group mt-5 border-t border-line pt-1">
      <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-sm font-bold text-brand-ink [&::-webkit-details-marker]:hidden"><ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />数字と出典を表で見る（{rows.length}件）</summary>
      <div className="overflow-x-auto">
        <table className="min-w-[44rem] text-left text-sm">
          <thead><tr className="border-b border-line text-xs text-ink-3"><th className="py-2 pr-4">提供元</th><th className="py-2 pr-4">掲載価格</th><th className="py-2 pr-4">条件</th><th className="py-2">出典</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line align-top last:border-0">
                <th scope="row" className="py-3 pr-4 font-bold text-ink">{r.name}</th>
                <td className="num py-3 pr-4 text-ink">{r.native}</td>
                <td className="py-3 pr-4">{r.note}</td>
                <td className="py-3 whitespace-nowrap"><EvidenceBadge value={r.evidence} /><a href={r.url} target="_blank" rel="noopener nofollow" className="ml-2 inline-flex items-center gap-1 font-bold text-brand-ink underline underline-offset-4">開く<ExternalLink className="size-3.5" aria-hidden /></a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
