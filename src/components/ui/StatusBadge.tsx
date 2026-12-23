import { STATUS_COLORS } from '@/config/theme';
import { cn } from '@/utils/format';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = STATUS_COLORS[status] ?? {
    bg: 'bg-surface',
    text: 'text-foreground',
    dot: 'bg-muted-foreground',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
        style.bg,
        style.text,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', style.dot)} aria-hidden="true" />
      {status === 'PartiallyPaid' ? 'Partially Paid' : status}
    </span>
  );
}
