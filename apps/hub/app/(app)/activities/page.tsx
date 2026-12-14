import type { Metadata } from 'next';
import Link from 'next/link';
import { Input } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { Icon } from '@/components/icons';
import { activityIcon, Avatar, EmptyState, PageTitle, selectClass } from '@/components/kit';
import { Pager } from '@/components/pager';
import { getActivities, getMembers } from '@/lib/data';
import { activityLabels, formatDate, outcomeLabels } from '@/lib/labels';

export const metadata: Metadata = { title: 'سجل التواصل' };

type Props = { searchParams: Promise<{ user_id?: string; type?: string; from?: string; to?: string; page?: string }> };

const outcomeTone: Record<string, string> = {
  positive: 'bg-success/12 text-success',
  won: 'bg-success/12 text-success',
  negative: 'bg-danger/10 text-danger',
  lost: 'bg-danger/10 text-danger',
  no_response: 'bg-warning/12 text-warning',
};

// The sheet's Activity Log tab: every call, WhatsApp message and meeting, newest first.
export default async function ActivitiesPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = { user_id: params.user_id, type: params.type && params.type in activityLabels ? params.type : undefined, from: params.from, to: params.to, page: params.page };
  const [activities, members] = await Promise.all([getActivities(filters), getMembers()]);
  const filtered = !!(filters.user_id || filters.type || filters.from || filters.to);

  return (
    <>
      <PageTitle title="سجل التواصل" description="كل تواصل سجّله الفريق، الأحدث أولاً. يُضاف من صفحة العميل المحتمل أو من التطبيق." />
      <DemoNotice />

      <form className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface-raised p-3 shadow-sm">
        <select name="user_id" defaultValue={params.user_id ?? ''} className={`${selectClass} min-w-40`} aria-label="الموظف">
          <option value="">كل الموظفين</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={filters.type ?? ''} className={`${selectClass} min-w-36`} aria-label="النوع">
          <option value="">كل الأنواع</option>
          {Object.entries(activityLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <span className="flex flex-wrap items-center gap-2 text-sm text-foreground-muted">
          من <Input name="from" type="date" defaultValue={params.from} className="w-auto rounded-xl" aria-label="من تاريخ" />
          إلى <Input name="to" type="date" defaultValue={params.to} className="w-auto rounded-xl" aria-label="إلى تاريخ" />
        </span>
        <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink-950 px-4 text-[15px] font-semibold text-white hover:bg-ink-800">
          <Icon name="filter" className="size-4" /> تطبيق
        </button>
        {filtered && (
          <Link href="/activities" className="px-2 text-sm text-foreground-muted hover:text-foreground">
            مسح الفلاتر
          </Link>
        )}
      </form>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-sm">
        {activities.rows.length === 0 ? (
          <EmptyState icon="activity" title="لا يوجد تواصل مسجّل">
            جرّب تغيير الفلاتر أو سجّل تواصلاً من صفحة العميل المحتمل.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-border">
            {activities.rows.map((a) => (
              <li key={a.id} className="flex gap-4 px-5 py-4 transition hover:bg-surface/60">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-subtle text-accent-text" title={activityLabels[a.type]}>
                  <Icon name={activityIcon[a.type]} className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {a.lead ? (
                      <Link href={`/crm/${a.lead.id}`} className="font-semibold hover:text-accent-text" dir="auto">
                        {a.lead.organization_name ?? a.lead.contact_name}
                      </Link>
                    ) : (
                      <span className="font-semibold">—</span>
                    )}
                    <span className="text-sm text-foreground-muted">{activityLabels[a.type]}</span>
                    {a.outcome && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${outcomeTone[a.outcome] ?? 'bg-surface text-foreground-muted'}`}>{outcomeLabels[a.outcome]}</span>}
                  </div>
                  {a.next_step && <p className="mt-1 text-sm">← {a.next_step}</p>}
                  {a.notes && <p className="mt-0.5 line-clamp-2 text-sm text-foreground-muted">{a.notes}</p>}
                  {a.lead && (
                    <p className="mt-1 font-mono text-xs text-foreground-muted" dir="ltr" style={{ textAlign: 'start' }}>
                      {a.lead.reference}
                    </p>
                  )}
                </div>
                <div className="hidden shrink-0 text-end sm:block">
                  <p className="flex items-center justify-end gap-2 text-sm font-medium">
                    {a.user?.name ?? '—'} <Avatar name={a.user?.name} className="size-7 text-[10px]" />
                  </p>
                  <p className="mt-1 text-xs text-foreground-muted">{formatDate(a.occurred_at)}</p>
                  {a.next_follow_up_on && <p className="mt-1 text-xs text-accent-text">متابعة: {formatDate(a.next_follow_up_on)}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Pager path="/activities" page={activities.page} lastPage={activities.lastPage} total={activities.total} params={{ ...filters, page: undefined }} />
    </>
  );
}
