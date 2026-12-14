import type { ReactNode } from 'react';
import Link from 'next/link';
import { brands } from '@unipal/brand';
import { Logo } from '@unipal/ui';
import { SidebarNav, type NavSection } from '@/components/sidebar-nav';
import { logout } from '@/lib/actions';
import { currentBrandId, requireUser } from '@/lib/session';

// The hub replaces the BD sheet: its tabs become these pages, and the app is one click away.
const sections: NavSection[] = [
  {
    items: [
      { href: '/', label: 'الرئيسية' },
      { href: '/crm', label: 'العملاء المحتملون' },
      { href: '/activities', label: 'سجل التواصل' },
      { href: '/clients', label: 'العملاء' },
    ],
  },
];

function DownloadButton() {
  return (
    <Link
      href="/apps"
      className="flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-strong"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      تنزيل التطبيق
    </Link>
  );
}

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const company = await currentBrandId();
  return (
    <div className="grid min-h-dvh md:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="border-border bg-surface-raised max-md:border-b md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:border-e">
        <div className="flex h-16 items-center px-5">
          <Link href="/" aria-label="الرئيسية">
            <Logo label={brands[company].labelAr} />
          </Link>
        </div>
        <div className="flex-1 px-3 pb-6 max-md:hidden">
          <SidebarNav sections={sections} />
        </div>
        <div className="p-4 max-md:hidden">
          <DownloadButton />
        </div>
        <details className="px-3 pb-3 md:hidden">
          <summary className="cursor-pointer rounded-md px-3 py-2 text-sm font-semibold hover:bg-surface">القائمة</summary>
          <div className="grid gap-3 pt-2">
            <SidebarNav sections={sections} />
            <DownloadButton />
          </div>
        </details>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-end gap-4 border-b border-border bg-background/90 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3 text-sm">
            <span className="grid size-8 place-items-center rounded-full bg-accent font-semibold text-accent-foreground" aria-hidden>
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="max-sm:hidden">{user.name}</span>
            <form action={logout}>
              <button type="submit" className="text-foreground-muted hover:text-foreground">
                خروج
              </button>
            </form>
          </div>
        </header>
        <main className="px-5 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
