import type { ReactNode } from 'react';
import Link from 'next/link';
import type { ActivityType, LeadStage } from '@unipal/api-client';
import { cn } from '@unipal/ui';
import { Icon, type IconName } from './icons';
import { stageLabels } from '@/lib/labels';

// Building blocks shared by the hub's pages, on top of @unipal/ui and the brand tokens.

/** Initials on a tinted circle. The tint follows the name, so a person keeps their color on every page. */
const avatarTints = ['bg-ink-100 text-ink-800', 'bg-sand-100 text-ink-800', 'bg-accent-subtle text-accent-text', 'bg-ink-200 text-ink-900', 'bg-sand-200 text-ink-900'];
export function Avatar({ name, className }: { name: string | null | undefined; className?: string }) {
  const label = (name ?? '?').trim();
  const initials = label.replace(/^\+/, '').split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
  const tint = avatarTints[[...label].reduce((s, c) => s + c.charCodeAt(0), 0) % avatarTints.length];
  return (
    <span className={cn('grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold', tint, className)} aria-hidden>
      {initials}
    </span>
  );
}

/** Stage as a pill with a dot. Status colors only for won / lost; open stages use the accent. */
const stageStyle: Record<LeadStage, string> = {
  new: 'bg-ink-50 text-ink-700 [--dot:var(--up-color-ink-400)]',
  contacted: 'bg-accent-subtle text-accent-text [--dot:var(--up-accent)]',
  meeting_scheduled: 'bg-accent-subtle text-accent-text [--dot:var(--up-accent)]',
  meeting_held: 'bg-accent-subtle text-accent-text [--dot:var(--up-accent)]',
  proposal_sent: 'bg-accent-subtle text-accent-text [--dot:var(--up-accent)]',
  negotiation: 'bg-accent text-accent-foreground [--dot:currentColor]',
  verbal_commit: 'bg-accent text-accent-foreground [--dot:currentColor]',
  won: 'bg-success/12 text-success [--dot:currentColor]',
  lost: 'bg-danger/10 text-danger [--dot:currentColor]',
  paused: 'bg-surface text-foreground-muted border border-border [--dot:var(--up-color-ink-300)]',
  ghosted: 'bg-surface text-foreground-muted border border-border [--dot:var(--up-color-ink-300)]',
  excluded: 'bg-surface text-foreground-muted border border-border line-through [--dot:var(--up-color-ink-300)]',
};
export function StagePill({ stage, className }: { stage: LeadStage; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', stageStyle[stage], className)}>
      <span className="size-1.5 rounded-full bg-[var(--dot)]" />
      {stageLabels[stage]}
    </span>
  );
}

export const activityIcon: Record<ActivityType, IconName> = {
  whatsapp: 'whatsapp',
  call: 'phone',
  email: 'mail',
  meeting: 'meeting',
  proposal: 'doc',
  follow_up: 'clock',
  note: 'note',
};

type Tone = 'accent' | 'ink' | 'danger' | 'success' | 'warning';
const toneChip: Record<Tone, string> = {
  accent: 'bg-accent-subtle text-accent-text',
  ink: 'bg-ink-50 text-ink-700',
  danger: 'bg-danger/10 text-danger',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/12 text-warning',
};

export function StatCard({ icon, label, value, note, tone = 'ink', href }: { icon: IconName; label: string; value: ReactNode; note?: ReactNode; tone?: Tone; href?: string }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-foreground-muted">{label}</p>
        <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl md:size-10', toneChip[tone])}>
          <Icon name={icon} />
        </span>
      </div>
      <p className={cn('mt-2 text-2xl font-bold tracking-tight tabular-nums md:mt-3 md:text-3xl', tone === 'danger' && 'text-danger')} dir="ltr" style={{ textAlign: 'end' }}>
        {value}
      </p>
      {note && <p className="mt-1 text-xs text-foreground-muted">{note}</p>}
    </>
  );
  const cls = 'block rounded-2xl border border-border bg-surface-raised p-4 shadow-sm md:p-5 transition hover:-translate-y-0.5 hover:shadow-md';
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** A titled card section. */
export function Panel({ title, icon, action, children, className, bodyClassName }: { title?: ReactNode; icon?: IconName; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={cn('overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-sm', className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 className="flex items-center gap-2 font-semibold">
            {icon && <Icon name={icon} className="size-5 text-accent-text" />}
            {title}
          </h2>
          {action}
        </header>
      )}
      <div className={cn('p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

export function EmptyState({ icon = 'check', title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center gap-2 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-surface text-foreground-muted">
        <Icon name={icon} className="size-6" />
      </span>
      <p className="font-semibold">{title}</p>
      {children && <p className="max-w-sm text-sm text-foreground-muted">{children}</p>}
    </div>
  );
}

/** Round icon button for quick actions in rows (call, WhatsApp). */
export function IconLink({ href, icon, label, external, className }: { href: string; icon: IconName; label: string; external?: boolean; className?: string }) {
  return (
    <a
      href={href}
      title={label}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cn('grid size-8 place-items-center rounded-full border border-border text-foreground-muted transition hover:border-accent hover:bg-accent-subtle hover:text-accent-text', className)}
    >
      <Icon name={icon} className="size-4" />
    </a>
  );
}

export const whatsappHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`;

/** Due date as a colored chip: overdue, today, or upcoming. */
export function DueChip({ date }: { date: string | null }) {
  if (!date) return <span className="text-sm text-foreground-muted">—</span>;
  const days = Math.round((new Date(`${date}T00:00:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000);
  const [text, cls] =
    days < 0
      ? [`متأخر ${-days} يوم`, 'bg-danger/10 text-danger']
      : days === 0
        ? ['اليوم', 'bg-warning/12 text-warning']
        : days === 1
          ? ['غداً', 'bg-ink-50 text-ink-700']
          : [new Intl.DateTimeFormat('ar-AE', { day: 'numeric', month: 'short' }).format(new Date(date)), 'bg-ink-50 text-ink-700'];
  return <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', cls)}>{text}</span>;
}

export function PageTitle({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-[28px]">{title}</h1>
        {description && <p className="mt-1 text-foreground-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export const selectClass = 'h-11 rounded-xl border border-border-strong bg-background px-3 text-[15px] focus:outline-2 focus:outline-offset-1 focus:outline-focus-ring';
