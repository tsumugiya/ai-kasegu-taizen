import { cn } from '@/lib/cn';
/** 5段階のメーター。値は文字でも必ず出す。 */
export function Meter({ label, value, text, tone = 'brand' }: { label: string; value: number; text: string; tone?: 'brand' | 'sun' }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs"><span className="text-ink-3">{label}</span><span className="font-bold text-ink">{text}</span></div>
      <div className="mt-1.5 flex gap-1" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= value ? (tone === 'brand' ? 'bg-brand' : 'bg-sun') : 'bg-sunken')} />)}
      </div>
    </div>
  );
}
