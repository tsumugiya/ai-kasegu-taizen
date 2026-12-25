import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { CalendarDays, Check, ChevronDown, PartyPopper, RotateCcw, Target, Wallet } from 'lucide-react';
import { Button } from '../ui/button';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { readProgress, writeProgress } from '@/lib/progress';

export interface PlaybookMeta { method: string; icon: string; duration: string; budget: string; goal: string; steps: { title: string; items: { id: string; text: string }[] }[] }

export default function PlaybookTracker({ slug, playbook }: { slug: string; playbook: PlaybookMeta }) {
  const all = playbook.steps.flatMap((s) => s.items.map((i) => i.id));
  const [done, setDone] = useState<string[]>([]);
  const [saved, setSaved] = useState(true);
  const [open, setOpen] = useState(0);
  useEffect(() => {
    const d = readProgress(slug).filter((id) => all.includes(id));
    setDone(d);
    const next = playbook.steps.findIndex((s) => s.items.some((i) => !d.includes(i.id)));
    setOpen(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
  const commit = (d: string[]) => { setDone(d); setSaved(writeProgress(slug, d)); };
  const toggle = (id: string, step: number) => {
    const checked = !done.includes(id);
    const next = checked ? [...done, id] : done.filter((x) => x !== id);
    commit(next);
    trackEvent('playbook_check', { playbook: slug, checked, step_number: step, done_count: next.length, total_count: all.length });
  };
  const pct = Math.round((done.length / all.length) * 100);
  return (
    <MotionConfig reducedMotion="user">
      <div className="mb-10">
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          {([[Target, 'ゴール', playbook.goal], [CalendarDays, '目安の期間', playbook.duration], [Wallet, '最初の費用', playbook.budget]] as const).map(([Icon, k, x]) => (
            <div key={k} className="flex gap-3 rounded-xl border border-line bg-surface p-4 shadow-card sm:block"><dt className="flex w-28 shrink-0 items-center gap-2 text-xs font-bold text-ink-3 sm:w-auto"><Icon className="size-4" aria-hidden />{k}</dt><dd className="font-bold text-ink sm:mt-1.5">{x}</dd></div>
          ))}
        </dl>
        <section className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface shadow-card" aria-labelledby="tracker-title">
          <div className="p-5 md:p-6">
            <div className="flex items-end justify-between gap-4">
              <div><h2 id="tracker-title" className="text-lg font-extrabold">進み具合</h2><p className="text-xs text-ink-3">{saved ? 'このブラウザに自動で保存します' : 'このブラウザでは保存できませんでした'}</p></div>
              <p className="num text-ink" aria-live="polite"><b className="text-3xl font-semibold">{pct}</b>%<span className="ml-3 text-sm text-ink-3">{done.length}/{all.length}</span></p>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-labelledby="tracker-title">
              <motion.div className="h-full rounded-full grad" initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 200, damping: 28 }} />
            </div>
          </div>
          {pct === 100 && <p className="flex items-center gap-2 border-t border-line bg-brand-soft px-6 py-4 font-bold text-ink"><PartyPopper className="size-5" aria-hidden />すべて完了しました。結果をコメントで教えてください。</p>}
          <ol className="divide-y divide-line border-t border-line">
            {playbook.steps.map((s, i) => {
              const n = s.items.filter((x) => done.includes(x.id)).length;
              const full = n === s.items.length;
              return (
                <li key={s.title}>
                  <button type="button" className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-hover md:px-6" aria-expanded={open === i} aria-controls={`step-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                    <span className={cn('num grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold', full ? 'grad-cta text-on-brand' : 'border border-line bg-sunken text-ink')}>{full ? <Check className="size-4 [stroke-width:3]" aria-label="完了" /> : i + 1}</span>
                    <span className="flex-1 font-bold text-ink">{s.title}</span><span className="num text-xs text-ink-3">{n}/{s.items.length}</span>
                    <ChevronDown className={cn('size-4 text-ink-3 transition-transform', open === i && 'rotate-180')} aria-hidden />
                  </button>
                  <ul id={`step-${i}`} hidden={open !== i} className="px-5 pb-5 md:px-6">
                    {s.items.map((x) => {
                      const on = done.includes(x.id);
                      return (
                        <li key={x.id}>
                          <label className="flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2.5 text-[0.95rem] hover:bg-hover">
                            <input type="checkbox" checked={on} onChange={() => toggle(x.id, i + 1)} className="peer sr-only" />
                            <span className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand', on ? 'border-brand bg-brand text-on-brand' : 'border-ink-3')}>{on && <Check className="size-4 [stroke-width:3.5]" aria-hidden />}</span>
                            <span className={on ? 'text-ink-3 line-through' : 'text-ink'}>{x.text}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
          {done.length > 0 && <div className="border-t border-line p-3 text-right"><Button variant="ghost" size="sm" onClick={() => commit([])}><RotateCcw aria-hidden />記録を消す</Button></div>}
        </section>
      </div>
    </MotionConfig>
  );
}
