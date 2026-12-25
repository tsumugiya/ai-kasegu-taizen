import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IconTile } from '../ui/method-icon';
import { readProgress } from '@/lib/progress';
import type { Category } from '@/lib/types';

export interface ShelfItem { slug: string; title: string; description: string; icon: string; category: Category; duration: string; budget: string; ids: string[] }
export default function PlaybookShelf({ items }: { items: ShelfItem[] }) {
  const [p, setP] = useState<Record<string, number>>({});
  useEffect(() => { setP(Object.fromEntries(items.map((i) => [i.slug, readProgress(i.slug).filter((x) => i.ids.includes(x)).length]))); }, [items]);
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map((i) => {
        const n = p[i.slug] ?? 0;
        return (
          <li key={i.slug}>
            <a href={`/playbooks/${i.slug}/`} className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition-[box-shadow,border-color] hover:border-brand hover:shadow-lift md:p-6">
              <div className="flex items-center gap-4"><IconTile name={i.icon} category={i.category} className="size-12" /><h2 className="jp-break text-lg leading-snug font-bold md:text-xl">{i.title}</h2></div>
              <p className="mt-4 text-[0.95rem]">{i.description}</p>
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm"><span><span className="text-ink-3">期間 </span><b className="text-ink">{i.duration}</b></span><span><span className="text-ink-3">最初の費用 </span><b className="text-ink">{i.budget}</b></span></p>
              <div className="mt-auto flex items-center gap-4 pt-6">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-track"><div className="h-full rounded-full grad" style={{ width: `${(n / i.ids.length) * 100}%` }} /></div>
                <span className="num text-xs text-ink-3">{n}/{i.ids.length}</span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-brand-ink">{n === 0 ? '始める' : n === i.ids.length ? '見返す' : '続ける'}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
