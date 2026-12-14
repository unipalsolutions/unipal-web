import type { ReactNode } from 'react';
import Link from 'next/link';
import { brands } from '@unipal/brand';
import { Logo } from '@unipal/ui';
import { Icon } from '@/components/icons';
import { Avatar } from '@/components/kit';
import { BottomNav, SidebarNav, type NavItem } from '@/components/sidebar-nav';
import { logout } from '@/lib/actions';
import { currentBrandId, requireUser } from '@/lib/session';

// The hub replaces the BD sheet: its tabs become these pages, and the app is one click away.
const items: NavItem[] = [
  { href: '/', label: 'الرئيسية', icon: 'home' },
  { href: '/crm', label: 'العملاء المحتملون', icon: 'leads' },
  { href: '/activities', label: 'سجل التواصل', icon: 'activity' },
  { href: '/clients', label: 'العملاء', icon: 'clients' },
];
const mobileItems: NavItem[] = [
  ...items.map((i) => (i.href === '/crm' ? { ...i, label: 'المحتملون' } : i.href === '/activities' ? { ...i, label: 'التواصل' } : i)),
  { href: '/apps', label: 'التطبيق', icon: 'download' },
];

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const company = await currentBrandId();
  const today = new Intl.DateTimeFormat('ar-AE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-ink-950 text-white lg:flex">
        <Link href="/" aria-label="الرئيسية" className="flex h-20 items-center px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/brand/lockup-ar-${company}-reversed.svg`} alt={brands[company].labelAr} className="h-10 w-auto" />
        </Link>
        <div className="flex-1 overflow-y-auto px-4 py-2">
          <p className="px-3.5 pb-2 text-[11px] font-semibold tracking-wider text-white/40">المبيعات</p>
          <SidebarNav items={items} />
        </div>
        <div className="grid gap-4 p-4">
          <div className="rounded-2xl bg-white/[0.06] p-4">
            <p className="text-sm font-semibold">تطبيق الجوال</p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">سجّل التواصل وتابع عملاءك من جوالك.</p>
            <Link href="/apps" className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-strong">
              <Icon name="download" className="size-4" />
              تنزيل التطبيق
            </Link>
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 px-1 pt-4">
            <Avatar name={user.name} className="bg-white/15 text-white" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-white/50" dir="ltr" style={{ textAlign: 'end' }}>
                {user.email}
              </p>
            </div>
            <form action={logout}>
              <button type="submit" title="خروج" aria-label="خروج" className="grid size-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
                <Icon name="logout" className="size-5" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md lg:h-[72px] lg:px-8">
          <Link href="/" aria-label="الرئيسية" className="lg:hidden">
            <Logo label={brands[company].labelAr} className="[&_svg]:size-8 [&>span>span:first-child]:text-lg" />
          </Link>
          <form action="/crm" className="relative ms-auto w-full max-w-md max-lg:hidden lg:ms-0">
            <Icon name="search" className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-5 text-foreground-muted" />
            <input
              name="search"
              type="search"
              placeholder="ابحث عن عميل بالاسم أو الهاتف…"
              aria-label="بحث"
              className="h-11 w-full rounded-xl border border-border bg-surface-raised ps-11 pe-4 text-[15px] shadow-sm placeholder:text-foreground-muted focus:outline-2 focus:outline-focus-ring"
            />
          </form>
          <p className="ms-auto hidden text-sm text-foreground-muted xl:block">{today}</p>
          <details className="relative ms-auto lg:hidden">
            <summary className="list-none" aria-label="الحساب">
              <Avatar name={user.name} />
            </summary>
            <div className="absolute end-0 top-12 z-30 w-56 rounded-2xl border border-border bg-surface-raised p-3 shadow-lg">
              <p className="truncate px-2 text-sm font-semibold">{user.name}</p>
              <p className="truncate px-2 text-xs text-foreground-muted">{user.email}</p>
              <form action={logout} className="mt-2 border-t border-border pt-2">
                <button type="submit" className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-surface">
                  <Icon name="logout" className="size-4" /> خروج
                </button>
              </form>
            </div>
          </details>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 pt-6 pb-28 lg:px-8 lg:py-8">{children}</main>
      </div>
      <BottomNav items={mobileItems} />
    </div>
  );
}
