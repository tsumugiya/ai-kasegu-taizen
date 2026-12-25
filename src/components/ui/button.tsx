import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-bold whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow,filter] duration-150 active:translate-y-px [&_svg]:size-[1.15em]',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-on-brand hover:brightness-110',
        cta: 'grad-cta text-on-brand shadow-[0_8px_24px_-8px_rgb(79_70_229/0.55),inset_0_1px_0_rgb(255_255_255/0.25)] hover:brightness-110',
        outline: 'border border-line bg-surface text-ink shadow-card hover:border-line-strong hover:bg-hover',
        ghost: 'text-ink-2 hover:bg-hover hover:text-ink',
      },
      size: { sm: 'h-9 px-3 text-sm', md: 'h-11 px-5 text-[0.95rem]', lg: 'h-13 px-7 text-base' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };
export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...(asChild ? {} : { type: 'button' as const })} {...props} />;
}
