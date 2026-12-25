import { ArrowUpRight, Check, ExternalLink, TriangleAlert } from 'lucide-react';
import { Badge, EvidenceBadge } from '../ui/badge';
import { Button } from '../ui/button';
import { IconTile } from '../ui/method-icon';
import { Meter } from '../ui/meter';
import { priceText, priceYenText, unitLabel } from '@/lib/format';
import { CATEGORY, DIFFICULTY, REGION, SATURATION, START_COST } from '@/lib/labels';
import type { Fx, Method, Price } from '@/lib/types';

export function PriceRow({ label, price, fx, large }: { label: string; price: Price | null; fx: Fx; large?: boolean }) {
  const jpy = priceYenText(price, fx);
  return (
    <div className="flex items-baseline gap-3">
      <span className="w-9 shrink-0 text-xs font-bold text-ink-3">{label}</span>
      <div className="min-w-0 flex-1">
        <span className={price ? `num font-semibold tracking-tight text-ink ${large ? 'text-[1.75rem] leading-snug' : 'text-[1.375rem] leading-snug'}` : 'text-sm font-bold text-ink-3'}>
          {price && price.unit !== 'rate' && <span className="mr-1.5 text-xs font-bold tracking-normal text-ink-2">{unitLabel(price.unit)}</span>}
          {priceText(price)}
        </span>
        {jpy && <span className="num block text-xs text-ink-3">{jpy}</span>}
      </div>
    </div>
  );
}

export function MethodDetail({ method: m, fx, standalone }: { method: Method; fx: Fx; standalone?: boolean }) {
  const e = m.estimates;
  return (
    <div className="space-y-7">
      <div>
        <div className="flex items-start gap-4">
          <IconTile name={m.icon} category={m.category} className="size-13" />
          <div>
            <p className="text-xs font-bold text-ink-3"><span className="num">No.{String(m.no).padStart(2, '0')}</span>　{CATEGORY[m.category].label}</p>
            {standalone ? <h1 id="_top" className="jp-break mt-0.5 text-2xl font-extrabold md:text-3xl">{m.name}</h1> : <h2 className="jp-break mt-0.5 text-xl font-extrabold">{m.name}</h2>}
          </div>
        </div>
        <p className="mt-4 text-ink">{m.summary}</p>
      </div>

      <section className="space-y-3 edge overflow-hidden rounded-xl border border-line bg-sunken p-5" aria-label="収益の目安">
        <PriceRow label="日本" price={m.price.jp} fx={fx} large />
        {m.price.jp?.note && <p className="pl-12 text-sm">{m.price.jp.note}</p>}
        <PriceRow label="海外" price={m.price.global} fx={fx} large />
        {m.price.global?.note && <p className="pl-12 text-sm">{m.price.global.note}</p>}
        <p className="border-t border-line pt-3 text-xs text-ink-3">公開価格や報告値で、成約額や収益の保証ではありません。円換算は {fx.date} のレート。</p>
      </section>

      <dl className="grid gap-4 text-sm">
        {([['お金の受け取り方', m.how_it_earns], ['現実ライン', m.reality], ['利益率', m.margin_note], ['向いている人', m.suited_for]] as const).map(([k, v]) => (
          <div key={k} className="sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-3"><dt className="font-bold text-ink">{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>

      <section>
        <h3 className="text-sm font-bold">始めやすさ<span className="ml-2 text-xs font-normal text-ink-3">編集部の推定</span></h3>
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4">
          <Meter label="難易度" value={e.difficulty} text={DIFFICULTY[e.difficulty]!} />
          <Meter label="混み具合" value={e.saturation} text={SATURATION[e.saturation]!} />
          <p className="text-sm"><span className="block text-xs text-ink-3">初期費用</span><b className="text-ink">{START_COST[e.start_cost]}</b></p>
          <p className="text-sm"><span className="block text-xs text-ink-3">初収益まで</span><b className="text-ink">{e.first_revenue}</b></p>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-bold">気をつけること</h3>
        <ul className="mt-2 space-y-2 text-sm">{m.risks.map((r) => <li key={r} className="flex gap-2"><TriangleAlert className="mt-1 size-4 text-warn" aria-hidden />{r}</li>)}</ul>
      </section>

      <div className="flex flex-wrap gap-3">
        {m.playbook && <Button asChild><a className="text-on-brand!" href={`/playbooks/${m.playbook}/`}>手順書で始める<ArrowUpRight aria-hidden /></a></Button>}
        {!standalone && <Button asChild variant="outline"><a href={`/methods/${m.id}/`}>専用ページを開く</a></Button>}
      </div>

      <section>
        <h3 className="text-sm font-bold">出典 <span className="num">{m.sources.length}</span>件</h3>
        {m.sources.length === 0 && <p className="mt-2 text-sm">確認できる出典がまだありません。情報をお持ちの方は GitHub から追加してください。</p>}
        <ul className="mt-2 divide-y divide-line">
          {m.sources.map((s) => (
            <li key={s.url + s.title} className="py-3">
              <a href={s.url} target="_blank" rel="noopener nofollow" className="group flex items-start justify-between gap-3 text-sm font-bold text-ink hover:text-brand-ink">{s.title}<ExternalLink className="mt-1 size-4 text-ink-3 group-hover:text-brand-ink" aria-hidden /></a>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-3">
                <EvidenceBadge value={s.evidence} />
                {s.body_checked ? <span className="inline-flex items-center gap-1"><Check className="size-3.5" aria-hidden />本文を確認</span> : <Badge className="border border-line text-ink-2">本文は未確認</Badge>}
                <span className="num">{s.checked_at} 確認</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-ink-3">対象地域: {m.regions.map((r) => REGION[r]).join('・')}</p>
      </section>
    </div>
  );
}
