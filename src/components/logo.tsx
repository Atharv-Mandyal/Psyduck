import { cn } from '@/lib/utils';
import { Bot } from 'lucide-react';

export function Logo({ className, showIcon = true }: { className?: string; showIcon?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2 font-headline text-2xl font-bold text-primary', className)}>
      {showIcon && <Bot />}
      <span>Psyduck</span>
    </div>
  );
}
