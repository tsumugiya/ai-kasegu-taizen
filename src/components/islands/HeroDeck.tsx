import { useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Shuffle } from 'lucide-react';
import { Button } from '../ui/button';
import { EvidenceBadge } from '../ui/badge';
import { Meter } from '../ui/meter';
import { catVars, MethodIcon } from '../ui/method-icon';
import { CATEGORY, DIFFICULTY } from '@/lib/labels';
import type { Category, Evidence } from '@/lib/types';

export interface DeckCard { id: string; no: number; name: string; category: Category; icon: string; unit: string; price: string; reality: string; difficulty: number; evidence: Evidence }

/** 図鑑カードの束。ボタンを押すたびに別の手法が一番上に来る。 */
export default function HeroDeck({ cards }: { cards: DeckCard[] }) {
  const [top, setTop] = useState(0);
  const shown = [0, 1, 2].map((d) => cards[(top + d) % cards.length]!);
  const draw = () => setTop((t) => (t + 1 + Math.floor(Math.random() * (cards.length - 4))) % cards.length);
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-[17.5rem] sm:max-w-[21rem]">
        <div className="relative h-[26rem]">
          <AnimatePresence initial={false}>
            {shown.map((c, depth) => (
              <motion.a
                key={c.id}
                href={`/methods/${c.id}/`}
                tabIndex={depth === 0 ? 0 : -1}
                aria-hidden={depth > 0}
                className="on-dark deck-card absolute inset-0 flex flex-col overflow-hidden rounded-[1.25rem] text-ink-2"
                style={{ ...catVars(c.category), zIndex: 3 - depth, transformOrigin: '50% 100%' }}
                initial={{ x: 0, y: 40, rotate: 0, opacity: 0, scale: 0.92 }}
                animate={{ x: depth * 16, y: depth * -4, rotate: depth * 5 - 2, opacity: 1, scale: 1 - depth * 0.03 }}
                exit={{ x: -260, rotate: -18, opacity: 0, transition: { duration: 0.28 } }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              >
                <div className="relative flex h-36 shrink-0 flex-col justify-between p-6 pb-0">
                  <span aria-hidden="true" className="num absolute -top-3 right-3 bg-gradient-to-b from-white/25 to-white/0 bg-clip-text text-[7.5rem] leading-none font-bold tracking-tighter text-transparent">{String(c.no).padStart(2, '0')}</span>
                  <span className="relative flex items-center gap-2 text-xs font-bold text-(--c-ink)"><span className="num text-ink-2">No.{String(c.no).padStart(2, '0')}</span>{CATEGORY[c.category].short}</span>
                  <span className="relative grid size-14 place-items-center rounded-2xl border border-white/20 bg-white/10 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]"><MethodIcon name={c.icon} className="size-7" /></span>
                </div>
                <div className="flex flex-1 flex-col p-6 pt-5">
                  <p className="jp-break text-[1.0625rem] leading-snug font-bold text-ink">{c.name}</p>
                  <p className="num mt-2 text-[1.625rem] leading-tight sm:text-[1.875rem] font-semibold tracking-tight text-ink">{c.unit && <span className="mr-1.5 text-sm font-bold tracking-normal text-ink-3">{c.unit}</span>}{c.price}</p>
                  <p className="mt-3 line-clamp-2 sm:line-clamp-3 border-t border-white/10 pt-3 text-[0.8125rem] leading-relaxed">{c.reality}</p>
                  <div className="mt-auto flex items-end gap-5 pt-3"><div className="flex-1"><Meter label="難易度（推定）" value={c.difficulty} text={DIFFICULTY[c.difficulty]!} /></div><EvidenceBadge value={c.evidence} /></div>
                </div>
              </motion.a>
            ))}
          </AnimatePresence>
        </div>
        <Button variant="outline" className="mx-auto mt-7 flex" onClick={draw}><Shuffle aria-hidden />別のカードを引く</Button>
        <p className="sr-only" aria-live="polite">{shown[0]!.name}</p>
      </div>
    </MotionConfig>
  );
}
