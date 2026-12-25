import { BadgeCheck, CircleHelp, MessageCircleMore, Newspaper, Layers2 } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';
import { EVIDENCE } from '@/lib/labels';
import type { Evidence } from '@/lib/types';

export const Badge = ({ className, ...p }: ComponentProps<'span'>) => (
  <span className={cn('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold whitespace-nowrap', className)} {...p} />
);
// 色だけに頼らず、形の違うアイコンと文字を必ず添える
const STYLE: Record<Evidence, { icon: typeof BadgeCheck; cls: string }> = {
  official: { icon: BadgeCheck, cls: 'bg-brand-soft text-brand-ink' },
  press: { icon: Newspaper, cls: 'bg-[#dfe9fb] text-[#274b94] dark:bg-[#1c2c4d] dark:text-[#a9c4fa]' },
  self_reported: { icon: MessageCircleMore, cls: 'bg-sun-soft text-sun-ink' },
  secondary: { icon: Layers2, cls: 'bg-[#ece5fa] text-[#5b3aa3] dark:bg-[#2e2447] dark:text-[#ccb8f6]' },
  estimate: { icon: CircleHelp, cls: 'bg-sunken text-ink-2' },
};
export function EvidenceBadge({ value, className }: { value: Evidence; className?: string }) {
  const { icon: Icon, cls } = STYLE[value];
  return (
    <Badge className={cn(cls, className)} title={EVIDENCE[value].description}>
      <Icon className="size-3.5" aria-hidden />
      <span className="sr-only">出典の信頼度: </span>
      {EVIDENCE[value].label}
    </Badge>
  );
}
