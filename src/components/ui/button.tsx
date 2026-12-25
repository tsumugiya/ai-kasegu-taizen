import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-bold whitespace-nowrap transition-[background-color,color,transform,box-shadow] duration-150 active:translate-y-px [&_svg]:size-[1.15em]',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-on-brand hover:brightness-110',
        sun: 'bg-[#f2a41f] text-[#2b1b00] hover:brightness-105',
        outline: 'border border-line bg-surface text-ink hover:border-brand hover:text-brand-ink',
        ghost: 'text-ink-2 hover:bg-sunken hover:text-ink',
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
