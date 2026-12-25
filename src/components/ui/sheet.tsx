import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** PC では右から、スマホでは下から出るパネル */
export function Sheet({ open, onOpenChange, title, children, className }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode; className?: string }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="app fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] data-[state=open]:animate-[fade_.2s_ease-out]" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            'app fixed z-50 flex flex-col overflow-hidden bg-surface shadow-lift outline-none',
            'inset-x-0 bottom-0 max-h-[88dvh] rounded-t-2xl border border-line data-[state=open]:animate-[rise_.28s_cubic-bezier(.2,.8,.2,1)]',
            'md:inset-y-3 md:right-3 md:bottom-3 md:left-auto md:max-h-none md:w-[min(34rem,92vw)] md:rounded-2xl md:data-[state=open]:animate-[slide_.28s_cubic-bezier(.2,.8,.2,1)]',
            className,
          )}
        >
          <div className="flex items-center justify-between gap-4 border-b border-line py-3 pr-3 pl-6">
            <Dialog.Title className="text-base font-bold text-ink">{title}</Dialog.Title>
            <Dialog.Close className="grid size-10 place-items-center rounded-lg text-ink-2 hover:bg-hover hover:text-ink" aria-label="閉じる"><X className="size-5" /></Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-5 pb-8">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
