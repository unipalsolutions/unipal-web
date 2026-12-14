import Link from 'next/link';
import { Card, CardTitle } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { PageHeader } from '@/components/page-header';
import { getPipeline } from '@/lib/data';
import { formatAed, formatNumber, stageLabels } from '@/lib/labels';
import { requireUser } from '@/lib/session';

// The sheet's Dashboard tab, live.
export default async function DashboardPage() {
  const user = await requireUser();
  const pipeline = await getPipeline();

  const stats = [
    { label: 'كل العملاء المحتملين', value: formatNumber(pipeline.total_leads), href: '/crm' },
    { label: 'مفتوحة', value: formatNumber(pipeline.open_leads), href: '/crm' },
    { label: 'متابعات مستحقة اليوم', value: formatNumber(pipeline.follow_ups_due), href: '/crm?follow_up_due=1', alert: pipeline.follow_ups_due > 0 },
    { label: 'تم الكسب', value: formatNumber(pipeline.won_leads), note: formatAed(pipeline.won_value), href: '/crm?stage=won' },
    { label: 'التوقع المرجّح', value: formatAed(pipeline.weighted_forecast), note: `من ${formatAed(pipeline.pipeline_value)}`, href: '/crm' },
    { label: 'بلا تواصل +14 يوم', value: formatNumber(pipeline.stale_14), note: `منها ${formatNumber(pipeline.stale_30)} فوق 30 يوم`, href: '/crm', alert: pipeline.stale_14 > 0 },
    { label: 'تواصل آخر 7 أيام', value: formatNumber(pipeline.activities_last_7_days), href: '/activities' },
    { label: 'بلا مسؤول', value: formatNumber(pipeline.unassigned), href: '/crm' },
  ];
  const maxStage = Math.max(1, ...pipeline.stages.map((s) => s.leads));

  return (
    <>
      <PageHeader title={`أهلاً ${user.name}`} description="ملخص فريق المبيعات اليوم." />
      <DemoNotice />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-lg border border-border bg-surface-raised p-5 shadow-sm transition-shadow hover:shadow-md">
            <p className="text-sm text-foreground-muted">{s.label}</p>
            <p className={`mt-2 text-3xl font-bold ${s.alert ? 'text-danger' : ''}`} dir="ltr">
              {s.value}
            </p>
            {s.note && (
              <p className="mt-1 text-xs text-foreground-muted" dir="ltr">
                {s.note}
              </p>
            )}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardTitle>حسب المرحلة</CardTitle>
          <ul className="mt-4 grid gap-2.5">
            {pipeline.stages.map((s) => (
              <li key={s.stage}>
                <Link href={`/crm?stage=${s.stage}`} className="grid grid-cols-[110px_1fr_40px] items-center gap-3 text-sm hover:opacity-80">
                  <span className="truncate">{stageLabels[s.stage]}</span>
                  <span className="h-2 rounded-full bg-surface">
                    <span className="block h-2 rounded-full bg-accent" style={{ width: `${(s.leads / maxStage) * 100}%` }} />
                  </span>
                  <span className="text-end font-semibold" dir="ltr">
                    {s.leads}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="overflow-x-auto p-0">
          <div className="p-5 pb-3">
            <CardTitle>حسب الموظف</CardTitle>
          </div>
          {pipeline.by_owner.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-foreground-muted">لا يوجد عملاء محتملون مسندون لموظفين بعد.</p>
          ) : (
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-y border-border text-foreground-muted">
                <tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:text-start [&>th]:font-medium">
                  <th>الموظف</th>
                  <th>الكل</th>
                  <th>مفتوحة</th>
                  <th>مستحقة</th>
                  <th>تواصل 7 أيام</th>
                  <th>مكسوبة</th>
                  <th>المرجّح</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pipeline.by_owner.map((o) => (
                  <tr key={o.user.id} className="hover:bg-surface [&>td]:px-4 [&>td]:py-3">
                    <td>
                      <Link href={`/crm?owner_id=${o.user.id}`} className="font-medium hover:underline">
                        {o.user.name}
                      </Link>
                    </td>
                    <td>{o.leads}</td>
                    <td>{o.open_leads}</td>
                    <td className={o.follow_ups_due > 0 ? 'font-semibold text-danger' : ''}>{o.follow_ups_due}</td>
                    <td>
                      <Link href={`/activities?user_id=${o.user.id}`} className="hover:underline">
                        {o.activities_last_7_days}
                      </Link>
                    </td>
                    <td>{o.won_leads}</td>
                    <td dir="ltr" className="text-end">
                      {formatAed(o.weighted_forecast)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </>
  );
}
