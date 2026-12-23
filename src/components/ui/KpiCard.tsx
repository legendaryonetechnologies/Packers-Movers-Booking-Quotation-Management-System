import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/format';

interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accentColor?: string;
  trend?: { label: string; positive?: boolean };
  onClick?: () => void;
}

export function KpiCard({ label, value, sublabel, icon: Icon, accentColor = 'text-primary', trend, onClick }: KpiCardProps) {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'group rounded-lg border border-border bg-card p-4 shadow-card text-left w-full transition-smooth',
        onClick && 'hover:border-primary/40 hover:shadow-elevated cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground truncate">{label}</p>
          <p className="mt-1.5 font-heading text-2xl sm:text-[26px] font-bold tracking-tight text-foreground tabular-nums leading-none">
            {value}
          </p>
        </div>
        <div className={cn('rounded-lg bg-surface p-2.5 shrink-0', accentColor)}>
          <Icon className="h-4.5 w-4.5" size={18} />
        </div>
      </div>
      {(sublabel || trend) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
          {sublabel && <span className="text-muted-foreground truncate">{sublabel}</span>}
          {trend && (
            <span
              className={cn(
                'font-semibold shrink-0',
                trend.positive ? 'text-[#24814E] dark:text-[#7ED4A3]' : 'text-[#BF4448] dark:text-[#EE8D90]'
              )}
            >
              {trend.label}
            </span>
          )}
        </div>
      )}
    </Comp>
  );
}
