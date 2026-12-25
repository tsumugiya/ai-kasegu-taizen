import * as L from 'lucide-react';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import type { Category } from '@/lib/types';

// data/methods の icon に書ける名前。足すときはここにも1行足す。
export const ICONS = {
  workflow: L.Workflow, 'clipboard-list': L.ClipboardList, 'phone-call': L.PhoneCall, send: L.Send, receipt: L.Receipt, search: L.Search, network: L.Network, 'message-circle': L.MessageCircle, timer: L.Timer, 'key-round': L.KeyRound, handshake: L.Handshake, briefcase: L.Briefcase, 'clipboard-check': L.ClipboardCheck, presentation: L.Presentation, 'graduation-cap': L.GraduationCap, scale: L.Scale, users: L.Users, 'book-open': L.BookOpen, rocket: L.Rocket, repeat: L.Repeat, wrench: L.Wrench, puzzle: L.Puzzle, hammer: L.Hammer, 'layout-template': L.LayoutTemplate, globe: L.Globe, laptop: L.Laptop, box: L.Box, 'building-2': L.Building2, plug: L.Plug, cable: L.Cable, bot: L.Bot, blocks: L.Blocks, smartphone: L.Smartphone, clapperboard: L.Clapperboard, newspaper: L.Newspaper, image: L.Image, radar: L.Radar, 'list-checks': L.ListChecks, link: L.Link,
} as const;

export const catColor = (c: Category) => `var(--cat-${c})`;
/** .tint や .deck-card に渡すカテゴリ色 */
export const catVars = (c: Category) => ({ '--c': catColor(c), '--c-ink': `var(--cat-${c}-ink)` }) as CSSProperties;
export function MethodIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? L.Sparkles;
  return <Icon className={className} aria-hidden />;
}
export function IconTile({ name, category, className }: { name: string; category: Category; className?: string }) {
  return (
    <span className={cn('tint grid size-11 shrink-0 place-items-center rounded-xl', className)} style={catVars(category)}>
      <MethodIcon name={name} className="size-[46%]" />
    </span>
  );
}
