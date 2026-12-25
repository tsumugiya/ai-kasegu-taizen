import { Slider as S } from 'radix-ui';
import { ChevronDown } from 'lucide-react';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

const base = 'h-11 w-full rounded-lg border border-line bg-surface text-sm dark:bg-hover text-ink transition-colors hover:border-line-strong';
export const Input = ({ className, ...p }: ComponentProps<'input'>) => <input className={cn(base, 'px-4 placeholder:text-ink-3', className)} {...p} />;

export function Select({ label, className, children, ...p }: ComponentProps<'select'> & { label: string }) {
  const id = useId();
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="mb-1 block text-xs font-bold text-ink-3">{label}</label>
      <select id={id} className={cn(base, 'appearance-none pr-9 pl-3 font-bold [&>option]:bg-surface [&>option]:text-ink')} {...p}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-3 bottom-3.5 size-4 text-ink-3" aria-hidden />
    </div>
  );
}

interface SliderProps { label: string; hint?: ReactNode; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void }
export function SliderField({ label, hint, value, min, max, step, display, onChange }: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span id={id} className="text-sm font-bold text-ink">{label}</span>
        <output className="num text-lg font-semibold text-ink">{display}</output>
      </div>
      <S.Root className="relative mt-1 flex h-9 touch-none items-center select-none" value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v!)}>
        <S.Track className="relative h-1.5 grow rounded-full bg-track"><S.Range className="absolute h-full rounded-full grad" /></S.Track>
        <S.Thumb aria-labelledby={id} aria-valuetext={display} className="block size-5 cursor-grab rounded-full border-[3px] border-brand bg-white shadow-lift transition-shadow hover:ring-4 hover:ring-brand/20 active:cursor-grabbing" />
      </S.Root>
      {hint && <p className="text-xs text-ink-3">{hint}</p>}
    </div>
  );
}
