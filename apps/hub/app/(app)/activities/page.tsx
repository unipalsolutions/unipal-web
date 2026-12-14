import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, Input, buttonClasses } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { PageHeader } from '@/components/page-header';
import { Pager } from '@/components/pager';
import { getActivities, getMembers } from '@/lib/data';
import { activityLabels, formatDate, outcomeLabels } from '@/lib/labels';

export const metadata: Metadata = { title: 'سجل التواصل' };

type Props = { searchParams: Promise<{ user_id?: string; type?: string; from?: string; to?: string; page?: string }> };

const select = 'h-11 rounded-md border border-border-strong bg-background px-3 text-[15px]';

// The sheet's Activity Log tab: every call, WhatsApp message and meeting, newest first.
export default async function ActivitiesPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = { user_id: params.user_id, type: params.type && params.type in activityLabels ? params.type : undefined, from: params.from, to: params.to, page: params.page };
  const [activities, members] = await Promise.all([getActivities(filters), getMembers()]);

  return (
    <>
      <PageHeader title="سجل التواصل" description="كل تواصل سجّله الفريق. يُضاف من صفحة العميل المحتمل أو من التطبيق." />
      <DemoNotice />

      <form className="mb-4 flex flex-wrap items-end gap-3">
        <select name="user_id" defaultValue={params.user_id ?? ''} className={select} aria-label="الموظف">
          <option value="">كل الموظفين</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={filters.type ?? ''} className={select} aria-label="النوع">
          <option value="">كل الأنواع</option>
          {Object.entries(activityLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <label className="grid gap-1 text-xs text-foreground-muted">
          من
          <Input name="from" type="date" defaultValue={params.from} />
        </label>
        <label className="grid gap-1 text-xs text-foreground-muted">
          إلى
          <Input name="to" type="date" defaultValue={params.to} />
        </label>
        <button type="submit" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          تطبيق
        </button>
      </form>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="border-b border-border text-foreground-muted">
            <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-start [&>th]:font-medium">
              <th>التاريخ</th>
              <th>الموظف</th>
              <th>العميل المحتمل</th>
              <th>النوع</th>
              <th>النتيجة</th>
              <th>الخطوة التالية</th>
              <th>المتابعة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {activities.rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-foreground-muted">
                  لا يوجد تواصل مسجّل بهذه الفلاتر.
                </td>
              </tr>
            )}
            {activities.rows.map((a) => (
              <tr key={a.id} className="align-top hover:bg-surface [&>td]:px-4 [&>td]:py-3">
                <td className="whitespace-nowrap">{formatDate(a.occurred_at)}</td>
                <td className="text-foreground-muted">{a.user?.name ?? '—'}</td>
                <td>
                  {a.lead && (
                    <Link href={`/crm/${a.lead.id}`} className="hover:underline">
                      <span dir="auto" className="font-medium">
                        {a.lead.organization_name ?? a.lead.contact_name}
                      </span>
                      <span className="block font-mono text-xs text-foreground-muted" dir="ltr">
                        {a.lead.reference}
                      </span>
                    </Link>
                  )}
                  {a.notes && <p className="mt-0.5 line-clamp-2 text-xs text-foreground-muted">{a.notes}</p>}
                </td>
                <td>{activityLabels[a.type]}</td>
                <td className="text-foreground-muted">{a.outcome ? outcomeLabels[a.outcome] : '—'}</td>
                <td className="min-w-48">{a.next_step ?? '—'}</td>
                <td className="whitespace-nowrap">{formatDate(a.next_follow_up_on)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Pager path="/activities" page={activities.page} lastPage={activities.lastPage} total={activities.total} params={{ ...filters, page: undefined }} />
    </>
  );
}
