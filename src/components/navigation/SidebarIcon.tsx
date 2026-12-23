import * as Icons from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export function SidebarIcon({ name, className }: { name: string; className?: string }) {
  const IconComp = (Icons as unknown as Record<string, LucideIcon>)[name] ?? Icons.Circle;
  return <IconComp className={className} size={16} strokeWidth={1.85} />;
}
