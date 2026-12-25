import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowRight, BookOpenCheck, Building2, Check, Clock, Code, Coins, Link2, PiggyBank, RotateCcw, Search, SlidersHorizontal, Sprout, Wallet, type LucideIcon } from 'lucide-react';
import { Badge, EvidenceBadge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input, Select } from '../ui/field';
import { Meter } from '../ui/meter';
import { catColor, catVars, IconTile } from '../ui/method-icon';
import { Sheet } from '../ui/sheet';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { MethodDetail, PriceRow } from './MethodDetail';
import { replaceUrl, trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { CATEGORY, CATEGORY_KEYS, DIFFICULTY, EVIDENCE, EVIDENCE_KEYS, REGION, SATURATION, START_COST } from '@/lib/labels';
import { answered, match, type Answers, type Budget, type Experience } from '@/lib/match';
import type { Fx, Method } from '@/lib/types';

const DEFAULT = { q: '', cat: 'all', diff: '', region: '', ev: '', cost: '', sort: 'no', b: '', e: '', h: '', m: '' };
type State = typeof DEFAULT;
const ALLOWED: Partial<Record<keyof State, string[]>> = {
  cat: ['all', ...CATEGORY_KEYS], diff: ['1', '2', '3', '4', '5'], region: Object.keys(REGION), ev: EVIDENCE_KEYS, cost: Object.keys(START_COST),
  sort: ['no', 'easy', 'quiet', 'match'], b: Object.keys(START_COST), e: ['beginner', 'business', 'developer'], h: ['3', '10', '20'],
};
/** 共有リンクを読む。知らない値は捨てる。 */
function readUrl(methods: Method[]): State {
  const p = new URLSearchParams(location.search);
  const s = { ...DEFAULT };
  for (const k of Object.keys(DEFAULT) as (keyof State)[]) {
    const v = p.get(k);
    if (v === null) continue;
    if (k === 'q') s.q = v.slice(0, 80);
    else if (k === 'm') s.m = methods.some((m) => m.id === v) ? v : '';
    else if (ALLOWED[k]!.includes(v)) s[k] = v;
  }
  return s;
}
function writeUrl(s: State) {
  const p = new URLSearchParams();
  for (const k of Object.keys(DEFAULT) as (keyof State)[]) if (s[k] !== DEFAULT[k]) p.set(k, s[k]);
  const q = p.toString();
  replaceUrl(`${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
}

const QUESTION_EVENT = { b: 'budget', e: 'skill', h: 'time' } as const;
const FILTER_EVENT = { cat: 'category', region: 'region', ev: 'evidence', sort: 'sort', cost: 'start_cost' } as const;

const QUESTIONS: { key: 'b' | 'e' | 'h'; title: string; options: { value: string; label: string; icon: LucideIcon }[] }[] = [
  { key: 'b', title: '最初に使えるお金', options: [{ value: 'zero', label: '0円', icon: Sprout }, { value: 'under50k', label: '〜5万円', icon: Coins }, { value: 'under300k', label: '〜30万円', icon: Wallet }, { value: 'corporate', label: '法人予算', icon: Building2 }] },
  { key: 'e', title: 'これまでの経験', options: [{ value: 'beginner', label: '未経験', icon: Sprout }, { value: 'business', label: '業務・営業', icon: PiggyBank }, { value: 'developer', label: '開発', icon: Code }] },
  { key: 'h', title: '週に使える時間', options: [{ value: '3', label: '3時間', icon: Clock }, { value: '10', label: '10時間', icon: Clock }, { value: '20', label: '20時間以上', icon: Clock }] },
];

export default function Explorer({ methods, fx }: { methods: Method[]; fx: Fx }) {
  const [s, setS] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const lastCard = useRef<HTMLElement | null>(null);
  useEffect(() => { setS(readUrl(methods)); setReady(true); }, [methods]);
  useEffect(() => { if (ready) writeUrl(s); }, [s, ready]);
  const set = (patch: Partial<State>) => setS((o) => ({ ...o, ...patch }));

  const filter = (key: keyof typeof FILTER_EVENT, value: string) => {
    set({ [key]: value });
    trackEvent('filter_change', { list: 'methods', filter_name: FILTER_EVENT[key], filter_value: value || 'all' });
  };

  const answers: Answers = { budget: (s.b || undefined) as Budget | undefined, experience: (s.e || undefined) as Experience | undefined, hours: s.h ? (Number(s.h) as 3 | 10 | 20) : undefined };
  const diagnosing = answered(answers);
  const answer = (key: 'b' | 'e' | 'h', value: string) => {
    if (s[key] !== value) trackEvent('diagnosis_select', { question: QUESTION_EVENT[key], value });
    setS((o) => {
      const next = { ...o, [key]: o[key] === value ? '' : value };
      const any = next.b || next.e || next.h;
      return { ...next, sort: any ? 'match' : o.sort === 'match' ? 'no' : o.sort };
    });
  };

  const { rows, counts } = useMemo(() => {
    const words = s.q.toLowerCase().normalize('NFKC').split(/\s+/).filter(Boolean);
    const base = methods
      .map((m) => ({ m, score: diagnosing ? match(m, answers) : null }))
      .filter(({ m, score }) => {
        if (diagnosing && score === null) return false;
        if (s.diff && m.estimates.difficulty > Number(s.diff)) return false;
        if (s.region && !m.regions.includes(s.region as never)) return false;
        if (s.ev && m.evidence !== s.ev) return false;
        if (s.cost && m.estimates.start_cost !== s.cost) return false;
        const hay = `${m.name} ${m.summary} ${m.how_it_earns} ${m.reality} ${m.suited_for} ${CATEGORY[m.category].label}`.toLowerCase().normalize('NFKC');
        return words.every((w) => hay.includes(w));
      });
    const counts: Record<string, number> = { all: base.length };
    for (const { m } of base) counts[m.category] = (counts[m.category] ?? 0) + 1;
    const rows = base.filter(({ m }) => s.cat === 'all' || m.category === s.cat);
    rows.sort((a, b) =>
      s.sort === 'match' ? (b.score ?? 0) - (a.score ?? 0) || a.m.no - b.m.no
        : s.sort === 'easy' ? a.m.estimates.difficulty - b.m.estimates.difficulty || a.m.no - b.m.no
          : s.sort === 'quiet' ? a.m.estimates.saturation - b.m.estimates.saturation || a.m.no - b.m.no
            : a.m.no - b.m.no);
    return { rows, counts };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [methods, s.q, s.cat, s.diff, s.region, s.ev, s.cost, s.sort, s.b, s.e, s.h]);

  const activeFilters = [s.diff, s.region, s.ev, s.cost].filter(Boolean).length;
  const dirty = diagnosing || activeFilters > 0 || s.q !== '' || s.cat !== 'all';
  const reset = () => setS({ ...DEFAULT });
  const share = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); trackEvent('share_filter_copy', { filter_count: activeFilters + [diagnosing, s.cat !== 'all', s.q !== ''].filter(Boolean).length }); } catch { /* 許可がないときは何もしない */ }
  };
  const selected = methods.find((m) => m.id === s.m);
  const usedRegions = Object.keys(REGION).filter((r) => methods.some((m) => m.regions.includes(r as never)));

  const filters = (
    <>
      <Select label="難易度（推定）" value={s.diff} onChange={(e) => set({ diff: e.target.value })}>
        <option value="">すべて</option>{[1, 2, 3, 4].map((d) => <option key={d} value={d}>{DIFFICULTY[d]}{d > 1 ? 'まで' : ''}</option>)}
      </Select>
      <Select label="地域" value={s.region} onChange={(e) => filter('region', e.target.value)}>
        <option value="">すべて</option>{usedRegions.map((r) => <option key={r} value={r}>{REGION[r]}</option>)}
      </Select>
      <Select label="出典の信頼度" value={s.ev} onChange={(e) => filter('ev', e.target.value)}>
        <option value="">すべて</option>{EVIDENCE_KEYS.filter((k) => methods.some((m) => m.evidence === k)).map((k) => <option key={k} value={k}>{EVIDENCE[k].label}</option>)}
      </Select>
      <Select label="初期費用（推定）" value={s.cost} onChange={(e) => filter('cost', e.target.value)}>
        <option value="">すべて</option>{Object.entries(START_COST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </Select>
    </>
  );

  return (
    <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 380, damping: 36 }}>
      <section id="shindan" className="wrap scroll-mt-24" aria-labelledby="shindan-title">
        <div className="edge overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="shindan-title" className="text-2xl font-extrabold md:text-3xl">30秒クイック診断</h2>
              <p className="mt-1">選ぶたびに、下の図鑑が合いそうな順に並び替わります。</p>
            </div>
            {diagnosing && <Button variant="ghost" size="sm" onClick={() => set({ b: '', e: '', h: '', sort: 'no' })}><RotateCcw aria-hidden />診断をやり直す</Button>}
          </div>
          <div className="mt-7 grid gap-7 lg:grid-cols-[4fr_3fr_3fr]">
            {QUESTIONS.map((q) => (
              <fieldset key={q.key} className="m-0 min-w-0 p-0">
                <legend className="mb-3 p-0 text-sm font-bold text-ink">{q.title}</legend>
                <div className={cn('grid gap-2', q.options.length === 4 ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4' : 'grid-cols-3')}>
                  {q.options.map((o) => {
                    const on = s[q.key] === o.value;
                    return (
                      <button key={o.value} type="button" aria-pressed={on} onClick={() => answer(q.key, o.value)}
                        className={cn('relative flex min-h-[5.25rem] flex-col items-center justify-center gap-1.5 rounded-xl border px-1 text-sm font-bold transition-colors', on ? 'border-brand bg-brand-soft text-ink ring-1 ring-brand [&>svg]:text-brand-ink' : 'border-line bg-sunken text-ink-2 hover:border-line-strong hover:bg-hover hover:text-ink [&>svg]:text-ink-3')}>
                        <o.icon className="size-5" aria-hidden />{o.label}
                        {on && <span className="absolute top-2 right-2 grid size-4 place-items-center rounded-full bg-brand text-on-brand"><Check className="size-3 [stroke-width:3.5]" aria-hidden /></span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          <div aria-live="polite">
            {diagnosing && (
              <div className="mt-7 flex flex-col gap-4 rounded-xl border border-brand/40 bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-ink">
                  <b className="num mr-0.5 text-3xl font-semibold">{counts.all}</b><b>件が条件に合いました。</b>
                  {rows[0] && <span className="block text-sm text-ink-2">いちばん合いそうなのは「{rows[0].m.name}」です。</span>}
                </p>
                <Button variant="cta" asChild><a href="#zukan" className="text-on-brand!">結果を見る<ArrowRight aria-hidden /></a></Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="zukan" className="wrap mt-20 scroll-mt-24" aria-labelledby="zukan-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="zukan-title" className="text-2xl font-extrabold md:text-3xl">稼ぎ方図鑑</h2>
          <Button variant="outline" size="sm" onClick={share}>{copied ? <Check aria-hidden /> : <Link2 aria-hidden />}{copied ? 'コピーしました' : 'この条件のリンクをコピー'}</Button>
        </div>
        <Tabs value={s.cat} onValueChange={(cat) => filter('cat', cat)} className="mt-6">
          <TabsList aria-label="カテゴリ">
            {(['all', ...CATEGORY_KEYS] as const).map((c) => (
              <TabsTrigger key={c} value={c} aria-controls="zukan-list">
                {c !== 'all' && <span className="size-2 rounded-full" style={{ background: catColor(c) }} />}
                {c === 'all' ? 'すべて' : CATEGORY[c].label}<span className="num text-xs opacity-90">{counts[c] ?? 0}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="mt-4 flex items-end gap-3">
          <div className="relative flex-1 md:max-w-xs">
            <Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-ink-3" aria-hidden />
            <Input type="search" value={s.q} onChange={(e) => set({ q: e.target.value })} placeholder="手法を検索（例: 経理、研修）" aria-label="手法を検索" className="pl-10" />
          </div>
          <Button variant="outline" className="px-4 md:hidden" onClick={() => setFiltersOpen(true)}><SlidersHorizontal aria-hidden />絞り込み{activeFilters > 0 && <span className="num grid size-5 place-items-center rounded-full bg-brand text-xs text-on-brand">{activeFilters}</span>}</Button>
          <div className="hidden flex-1 grid-cols-4 gap-3 md:grid">{filters}</div>
        </div>
        <div className="mt-6 flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
          <p aria-live="polite"><b className="num text-lg text-ink">{rows.length}</b>件を表示{dirty && <button type="button" className="ml-3 font-bold text-brand-ink underline underline-offset-4" onClick={reset}>条件をすべて外す</button>}</p>
          <label className="flex items-center gap-2 text-xs font-bold text-ink-3">並び順
            <select value={s.sort} onChange={(e) => filter('sort', e.target.value)} className="h-9 rounded-lg border border-line bg-surface px-2 text-sm font-bold text-ink dark:bg-hover [&>option]:bg-surface">
              {diagnosing && <option value="match">おすすめ度</option>}<option value="no">図鑑番号</option><option value="easy">やさしい順</option><option value="quiet">すいている順</option>
            </select>
          </label>
        </div>

        <ul id="zukan-list" className="mt-3 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map(({ m, score }, i) => (
              <motion.li key={m.id} layout={ready ? 'position' : false} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}>
                <MethodCard m={m} fx={fx} score={score} top={diagnosing && s.sort === 'match' && i < 3} onOpen={(el) => { lastCard.current = el; set({ m: m.id }); }} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {rows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-strong py-16 text-center">
            <p className="font-bold text-ink">条件に合う手法がありません</p>
            <p className="mt-1 text-sm">条件を1つ外すと見つかるかもしれません。</p>
            <Button className="mt-5" variant="outline" onClick={reset}>条件をすべて外す</Button>
          </div>
        )}
      </section>

      <Sheet open={Boolean(selected)} onOpenChange={(o) => { if (!o) { set({ m: '' }); lastCard.current?.focus(); } }} title="手法の詳細">
        {selected && <MethodDetail method={selected} fx={fx} />}
      </Sheet>
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen} title="絞り込み">
        <div className="grid gap-4">{filters}</div>
        <Button className="mt-7 w-full" onClick={() => setFiltersOpen(false)}><span><span className="num">{rows.length}</span>件を見る</span></Button>
      </Sheet>
    </MotionConfig>
  );
}

function MethodCard({ m, fx, score, top, onOpen }: { m: Method; fx: Fx; score: number | null; top: boolean; onOpen: (el: HTMLElement) => void }) {
  return (
    <article style={{ ...catVars(m.category), '--edge': top ? undefined : 'linear-gradient(90deg, var(--c), color-mix(in srgb, var(--c) 25%, transparent))' } as CSSProperties}
      className={cn('edge group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-surface p-5 shadow-card transition-[box-shadow,border-color] hover:shadow-lift has-[h3_a:focus-visible]:ring-2 has-[h3_a:focus-visible]:ring-brand', top ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-(--c)')}>
      <div className="flex items-start gap-3.5">
        <IconTile name={m.icon} category={m.category} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-ink-3"><span className="num font-semibold">No.{String(m.no).padStart(2, '0')}</span><span className="font-bold text-(--c-ink)">{CATEGORY[m.category].short}</span></p>
          <h3 className="jp-break mt-0.5 text-[1.0625rem] leading-snug font-bold">
            {/* カード全体を押せるようにし、JavaScript がなくても専用ページへ進める */}
            <a href={`/methods/${m.id}/`} className="outline-none after:absolute after:inset-0 after:rounded-2xl"
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(e.currentTarget); }}>{m.name}</a>
          </h3>
        </div>
        {score !== null && <div className={cn('-mt-1 -mr-1 rounded-lg px-2 py-1.5 text-center', top && 'bg-brand text-on-brand')}><span className={cn('block text-[0.65rem] font-bold', !top && 'text-ink-3')}>おすすめ度</span><span className={cn('num block text-2xl leading-none font-semibold', !top && 'text-ink')}>{score}</span></div>}
      </div>
      <p className="mt-3.5 text-sm">{m.summary}</p>
      <div className="mt-4 space-y-1.5 rounded-xl border border-line bg-sunken px-3.5 py-3">
        <PriceRow label="日本" price={m.price.jp} fx={fx} />
        <PriceRow label="海外" price={m.price.global} fx={fx} />
      </div>
      <p className="mt-4 mb-5 text-[0.8125rem] leading-relaxed"><b className="mr-2 text-ink">現実ライン</b>{m.reality}</p>
      <div className="mt-auto grid grid-cols-2 gap-5">
        <Meter label="難易度" value={m.estimates.difficulty} text={DIFFICULTY[m.estimates.difficulty]!} />
        <Meter label="混み具合" value={m.estimates.saturation} text={SATURATION[m.estimates.saturation]!} />
      </div>
      <div className="mt-5 flex h-10.5 items-end justify-between gap-2 border-t border-line">
        <div className="flex gap-1.5"><EvidenceBadge value={m.evidence} />{m.playbook && <Badge className="border border-line text-ink-2"><BookOpenCheck className="size-3.5" aria-hidden />手順書</Badge>}</div>
        {m.playbook
          ? <a href={`/playbooks/${m.playbook}/`} className="relative z-[1] inline-flex items-center gap-1 rounded-lg text-sm font-bold text-brand-ink underline-offset-4 hover:underline">始め方<ArrowRight className="size-4" aria-hidden /></a>
          : <span className="inline-flex items-center gap-1 text-sm font-bold text-ink-2 transition-colors group-hover:text-brand-ink" aria-hidden>詳細<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></span>}
      </div>
    </article>
  );
}
