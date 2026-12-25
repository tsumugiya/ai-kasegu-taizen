import { useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Shuffle } from 'lucide-react';
import { Button } from '../ui/button';
import { EvidenceBadge } from '../ui/badge';
import { Meter } from '../ui/meter';
import { catColor, MethodIcon } from '../ui/method-icon';
import { CATEGORY, DIFFICULTY } from '@/lib/labels';
import type { Category, Evidence } from '@/lib/types';

export interface DeckCard { id: string; no: number; name: string; category: Category; icon: string; price: string; reality: string; difficulty: number; evidence: Evidence }

/** 図鑑カードの束。ボタンを押すたびに別の手法が一番上に来る。 */
export default function HeroDeck({ cards }: { cards: DeckCard[] }) {
  const [top, setTop] = useState(0);
  const shown = [0, 1, 2].map((d) => cards[(top + d) % cards.length]!);
  const draw = () => setTop((t) => (t + 1 + Math.floor(Math.random() * (cards.length - 4))) % cards.length);
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-[17.5rem] sm:max-w-[21rem]">
        <div className="relative h-[27rem]">
          <AnimatePresence initial={false}>
            {shown.map((c, depth) => (
              <motion.a
                key={c.id}
                href={`/methods/${c.id}/`}
                tabIndex={depth === 0 ? 0 : -1}
                aria-hidden={depth > 0}
                className="absolute inset-0 flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-lift"
                style={{ zIndex: 3 - depth, transformOrigin: '50% 100%' }}
                initial={{ x: 0, y: 40, rotate: 0, opacity: 0, scale: 0.92 }}
                animate={{ x: depth * 16, y: depth * -4, rotate: depth * 5 - 2, opacity: 1, scale: 1 - depth * 0.03 }}
                exit={{ x: -260, rotate: -18, opacity: 0, transition: { duration: 0.28 } }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              >
                <div className="relative h-40 shrink-0 overflow-hidden text-white" style={{ background: `color-mix(in oklab, ${catColor(c.category)} 82%, black)` }}>
                  <span aria-hidden="true" className="num absolute -right-2 -bottom-9 text-[8.5rem] leading-none font-bold opacity-15">{String(c.no).padStart(2, '0')}</span>
                  <span className="absolute top-5 left-6 text-sm font-bold"><span className="num">No.{String(c.no).padStart(2, '0')}</span>　{CATEGORY[c.category].short}</span>
                  <MethodIcon name={c.icon} className="absolute bottom-5 left-6 size-16 [stroke-width:1.6]" />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <p className="jp-break text-lg leading-snug font-extrabold text-ink">{c.name}</p>
                  <p className="num text-xl font-semibold text-brand-ink">{c.price}</p>
                  <p className="line-clamp-3 text-[0.8125rem] leading-relaxed">{c.reality}</p>
                  <div className="mt-auto"><Meter label="難易度（推定）" value={c.difficulty} text={DIFFICULTY[c.difficulty]!} /></div>
                  <div><EvidenceBadge value={c.evidence} /></div>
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
