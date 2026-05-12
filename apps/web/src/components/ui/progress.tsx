import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  indicatorClassName?: string;
  style?: React.CSSProperties;
}

export function Progress({ value, max = 100, className, indicatorClassName, style }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={cn('relative h-2 w-full overflow-hidden rounded-full bg-muted', className)} style={style}>
      <div
        className={cn('h-full rounded-full bg-primary transition-all duration-300', indicatorClassName)}
        style={{ width: `${pct}%`, background: style?.['--progress-color' as keyof React.CSSProperties] as string | undefined }}
      />
    </div>
  );
}
