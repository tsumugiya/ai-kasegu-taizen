import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';
export const Card = ({ className, ...p }: ComponentProps<'div'>) => <div className={cn('rounded-2xl border border-line bg-surface shadow-card', className)} {...p} />;
