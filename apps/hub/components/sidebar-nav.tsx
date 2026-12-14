'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@unipal/ui';
import { Icon, type IconName } from './icons';

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

const useActive = () => {
  const pathname = usePathname();
  return (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
};

/** The dark sidebar's links (desktop). */
export function SidebarNav({ items }: { items: NavItem[] }) {
  const isActive = useActive();
  return (
    <nav aria-label="أقسام اللوحة" className="grid gap-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={cn(
            'relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] text-white/70 transition-colors hover:bg-white/5 hover:text-white',
            isActive(item.href) && 'bg-white/10 font-semibold text-white before:absolute before:inset-y-2 before:start-0 before:w-1 before:rounded-full before:bg-accent',
          )}
        >
          <Icon name={item.icon} className="size-5" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Bottom tab bar on phones. */
export function BottomNav({ items }: { items: NavItem[] }) {
  const isActive = useActive();
  return (
    <nav aria-label="أقسام اللوحة" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-surface-raised/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={cn('flex flex-col items-center gap-1 py-2.5 text-[11px] text-foreground-muted', isActive(item.href) && 'font-semibold text-accent-text')}
        >
          <Icon name={item.icon} className="size-5" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
