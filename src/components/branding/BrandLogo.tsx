import { useState } from 'react';
import { BRAND } from '@/config/brand';
import { cn } from '@/utils/format';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'print';
  showText?: boolean;
  lightText?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-7 w-auto',
  md: 'h-9 w-auto',
  lg: 'h-12 w-auto',
  print: 'h-14 w-auto',
};

export function BrandLogo({ size = 'md', showText = true, lightText = false, className }: BrandLogoProps) {
  const [src, setSrc] = useState<string>(BRAND.localLogo);

  return (
    <div className={cn('inline-flex items-center gap-2.5 shrink-0 select-none', className)}>
      <img
        src={src}
        alt="Legendary One — Official Logo"
        className={cn(SIZE_MAP[size], 'object-contain')}
        onError={() => {
          if (src !== BRAND.fallbackLogo) setSrc(BRAND.fallbackLogo);
        }}
      />
      {showText && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={cn(
              'font-heading font-bold tracking-tight truncate',
              size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-[15px]',
              lightText ? 'text-[#F5EEF3]' : 'text-foreground'
            )}
          >
            {BRAND.shortName}
          </span>
          <span
            className={cn(
              'text-[10px] tracking-wide uppercase font-medium truncate',
              lightText ? 'text-[#C5B6C0]' : 'text-muted-foreground'
            )}
          >
            Packers &amp; Movers
          </span>
        </div>
      )}
    </div>
  );
}
