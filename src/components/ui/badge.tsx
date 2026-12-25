import { BadgeCheck, CircleHelp, MessageCircleMore, Newspaper, Layers2 } from 'lucide-react';
import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { EVIDENCE } from '@/lib/labels';
import type { Evidence } from '@/lib/types';

export const Badge = ({ className, ...p }: ComponentProps<'span'>) => (
  <span className={cn('inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold whitespace-nowrap', className)} {...p} />
);
// 色だけに頼らず、形の違うアイコンと文字を必ず添える
const STYLE: Record<Evidence, { icon: typeof BadgeCheck; tone: string }> = {
  official: { icon: BadgeCheck, tone: 'advisory' },
  press: { icon: Newspaper, tone: 'development' },
  self_reported: { icon: MessageCircleMore, tone: 'emerging' },
  secondary: { icon: Layers2, tone: 'product' },
  estimate: { icon: CircleHelp, tone: 'neutral' },
};
export function EvidenceBadge({ value, className }: { value: Evidence; className?: string }) {
  const { icon: Icon, tone } = STYLE[value];
  return (
    <Badge className={cn('tint', className)} style={{ '--c': `var(--cat-${tone})`, '--c-ink': `var(--cat-${tone}-ink)` } as CSSProperties} title={EVIDENCE[value].description}>
      <Icon className="size-3.5" aria-hidden />
      <span className="sr-only">出典の信頼度: </span>
      {EVIDENCE[value].label}
    </Badge>
  );
}
