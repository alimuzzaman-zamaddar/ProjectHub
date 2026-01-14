import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ProgressBar({ value, showLabel = true, size = 'md', className }: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));
  
  const getProgressColor = () => {
    if (clampedValue >= 100) return 'bg-success';
    if (clampedValue >= 60) return 'bg-primary';
    if (clampedValue >= 30) return 'bg-warning';
    return 'bg-destructive';
  };

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className={cn('flex-1 overflow-hidden rounded-full bg-secondary', sizeClasses[size])}>
        <div
          className={cn('h-full rounded-full transition-all duration-500', getProgressColor())}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {showLabel && (
        <span className="min-w-[3rem] text-right text-sm font-medium text-muted-foreground">
          {clampedValue}%
        </span>
      )}
    </div>
  );
}
