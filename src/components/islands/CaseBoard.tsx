import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Eye, Search } from 'lucide-react';
import { Badge, EvidenceBadge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input, Select } from '../ui/field';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { replaceUrl, trackEvent } from '@/lib/analytics';
import { money, toYen, yen } from '@/lib/format';
import { EVIDENCE, EVIDENCE_KEYS, KIND, REGION } from '@/lib/labels';
import type { CaseItem, Evidence, Fx } from '@/lib/types';

const GROUPS: [string, string][] = [['all', 'すべて'], ['jp-x', '国内のX投稿'], ['global-x', '海外のX投稿'], ['reddit', 'Reddit'], ['indie-hackers', 'Indie Hackers'], ['exits', '売却・統計'], ['countries', '他の国'], ['jp-market', '国内の制度・発表']];
const PAGE = 24;
const CHANNEL = { x: 'X', reddit: 'Reddit', indiehackers: 'Indie Hackers', news: '記事', website: 'Webページ' };

export default function CaseBoard({ cases, fx }: { cases: Record<string, CaseItem[]>; fx: Fx }) {
  const [g, setG] = useState('all'); const [ev, setEv] = useState(''); const [q, setQ] = useState(''); const [sort, setSort] = useState('default'); const [limit, setLimit] = useState(PAGE);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    if (GROUPS.some(([k]) => k === p.get('g'))) setG(p.get('g')!);
    if (EVIDENCE_KEYS.includes(p.get('ev') as Evidence)) setEv(p.get('ev')!);
    setQ((p.get('q') ?? '').slice(0, 80)); setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (g !== 'all') p.set('g', g); if (ev) p.set('ev', ev); if (q) p.set('q', q);
    replaceUrl(`${location.pathname}${p.size ? `?${p}` : ''}`); setLimit(PAGE);
  }, [g, ev, q, ready]);
  const rows = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = (g === 'all' ? GROUPS.slice(1).flatMap(([k]) => cases[k] ?? []) : (cases[g] ?? [])).filter((c) => (!ev || c.evidence === ev) && words.every((w) => `${c.title} ${c.note ?? ''}`.toLowerCase().includes(w)));
    if (sort === 'new') list.sort((a, b) => (b.posted_at ?? '').localeCompare(a.posted_at ?? ''));
    if (sort === 'views') list.sort((a, b) => (b.metrics?.views ?? -1) - (a.metrics?.views ?? -1));
    if (sort === 'revenue') list.sort((a, b) => (b.monthly_revenue?.amount ?? -1) - (a.monthly_revenue?.amount ?? -1));
    return list;
  }, [cases, g, ev, q, sort]);
  const filter = (name: 'category' | 'evidence' | 'sort', value: string, apply: (v: string) => void) => {
    apply(value);
    trackEvent('filter_change', { list: 'cases', filter_name: name, filter_value: value || 'all' });
  };
  return (
    <div>
      <Tabs value={g} onValueChange={(v) => filter('category', v, setG)}><TabsList aria-label="情報の種類">{GROUPS.map(([k, l]) => <TabsTrigger key={k} value={k} aria-controls="case-list">{l}<span className="num text-xs opacity-90">{k === 'all' ? Object.values(cases).flat().length : cases[k]?.length}</span></TabsTrigger>)}</TabsList></Tabs>
      <div className="mt-5 grid grid-cols-2 items-end gap-3 md:grid-cols-[1fr_12rem_12rem]">
        <div className="relative col-span-2 md:col-span-1"><Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-ink-3" aria-hidden /><Input type="search" className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="事例を検索" aria-label="事例を検索" /></div>
        <Select label="出典の信頼度" value={ev} onChange={(e) => filter('evidence', e.target.value, setEv)}><option value="">すべて</option>{EVIDENCE_KEYS.map((k) => <option key={k} value={k}>{EVIDENCE[k].label}</option>)}</Select>
        <Select label="並び順" value={sort} onChange={(e) => filter('sort', e.target.value, setSort)}><option value="default">種類ごと</option><option value="new">新しい順</option><option value="views">表示回数順</option><option value="revenue">月次売上順</option></Select>
      </div>
      <p className="mt-5 text-sm" aria-live="polite"><b className="num text-lg text-ink">{rows.length}</b>件</p>
      <ul id="case-list" className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.slice(0, limit).map((c) => (
          <li key={c.id} className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift">
            <div className="flex flex-wrap items-center gap-1.5"><EvidenceBadge value={c.evidence} />{KIND[c.kind] !== EVIDENCE[c.evidence].label && <Badge className="border border-line text-ink-2">{KIND[c.kind]}</Badge>}{!c.body_checked && <Badge className="border border-line text-ink-2">本文は未確認</Badge>}<span className="ml-auto text-xs font-bold text-ink-3">{REGION[c.region]}</span></div>
            <h2 className="jp-break mt-3 leading-snug font-bold">{c.title}</h2>
            {c.note && <p className="mt-2 text-sm">{c.note}</p>}
            {c.monthly_revenue && <p className="num mt-3 text-[1.75rem] leading-tight font-semibold tracking-tight text-ink">{money(c.monthly_revenue.amount, c.monthly_revenue.currency)}<span className="ml-2 text-xs font-bold tracking-normal text-ink-3">/月　約{yen(toYen(c.monthly_revenue.amount, c.monthly_revenue.currency, fx))}</span></p>}
            <div className="mt-auto pt-4">
              {c.metrics && <p className="num flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-xs text-ink-3"><span className="inline-flex items-center gap-1"><Eye className="size-3.5" aria-label="表示回数" />{c.metrics.views.toLocaleString('ja-JP')}</span>{c.metrics.views >= 100 ? <><span>いいね率 {c.metrics.like_rate}%</span><span>保存率 {c.metrics.bookmark_rate}%</span></> : <span>表示が少なく率は参考外</span>}</p>}
              <p className="mt-3 flex items-center justify-between gap-3 text-xs text-ink-3"><span className="num">{c.posted_at ?? '日付不明'}</span><a href={c.url} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 text-sm font-bold text-brand-ink underline-offset-4 hover:underline">{CHANNEL[c.channel]}で見る<ExternalLink className="size-3.5" aria-hidden /></a></p>
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="rounded-2xl border border-dashed border-line-strong py-14 text-center font-bold text-ink">条件に合う事例がありません</p>}
      {rows.length > limit && <div className="mt-8 text-center"><Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>さらに{Math.min(PAGE, rows.length - limit)}件を見る</Button></div>}
    </div>
  );
}
