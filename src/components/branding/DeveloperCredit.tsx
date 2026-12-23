import { BRAND } from '@/config/brand';
import { cn } from '@/utils/format';

interface DeveloperCreditProps {
  className?: string;
  light?: boolean;
}

export function DeveloperCredit({ className, light = false }: DeveloperCreditProps) {
  return (
    <p
      className={cn(
        'text-[11px] leading-none',
        light ? 'text-[#C5B6C0]' : 'text-muted-foreground',
        className
      )}
    >
      Powered by{' '}
      <a
        href={BRAND.companyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'font-semibold underline-offset-2 hover:underline transition-colors',
          light ? 'text-[#F3A286] hover:text-white' : 'text-primary hover:text-primary-hover'
        )}
      >
        {BRAND.company}
      </a>
    </p>
  );
}
