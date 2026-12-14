import Link from 'next/link';
import { DemoNotice } from '@/components/demo-notice';
import { Icon } from '@/components/icons';
import { activityIcon, Avatar, DueChip, EmptyState, IconLink, Panel, StagePill, StatCard, whatsappHref } from '@/components/kit';
import { getActivities, getLeads, getMembers, getPipeline } from '@/lib/data';
import { activityLabels, formatAed, formatDate, formatNumber, outcomeLabels, stageLabels } from '@/lib/labels';
import { can, requireUser } from '@/lib/session';
import { NewLeadForm } from './crm/new-lead-form';

const greeting = () => {
  const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Dubai' }).format(new Date()));
  return hour < 12 ? 'صباح الخير' : 'مساء الخير';
};

// The sheet's Dashboard tab, live, with the day's work first.
export default async function DashboardPage() {
  const user = await requireUser();
  const [pipeline, mine, activities, members, canManage] = await Promise.all([
    getPipeline(),
    getLeads({ owner_id: 'me', follow_up_due: '1', sort: 'follow_up' }),
    getActivities(),
    getMembers(),
    can('crm.manage'),
  ]);
  // Managers without leads of their own see the whole team's due follow-ups.
  const team = mine.total === 0;
  const due = team ? await getLeads({ follow_up_due: '1', sort: 'follow_up' }) : mine;

  const funnel = pipeline.stages.filter((s) => s.leads > 0);
  const maxStage = Math.max(1, ...funnel.map((s) => s.leads));
  const maxOpen = Math.max(1, ...pipeline.by_owner.map((o) => o.open_leads));

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-accent-text">{greeting()}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-[28px]">{user.name}</h1>
          <p className="mt-1 text-foreground-muted">
            {pipeline.follow_ups_due > 0 ? `عند الفريق ${formatNumber(pipeline.follow_ups_due)} متابعة مستحقة اليوم.` : 'لا توجد متابعات مستحقة اليوم.'}
          </p>
        </div>
        {canManage && <NewLeadForm members={members} />}
      </div>
      <DemoNotice />

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <StatCard icon="calendar" label="متابعات مستحقة" value={formatNumber(pipeline.follow_ups_due)} tone={pipeline.follow_ups_due ? 'danger' : 'ink'} note="موعدها اليوم أو قبله" href="/crm?follow_up_due=1" />
        <StatCard icon="leads" label="عملاء محتملون مفتوحون" value={formatNumber(pipeline.open_leads)} tone="accent" note={`من أصل ${formatNumber(pipeline.total_leads)}`} href="/crm" />
        <StatCard icon="clock" label="بلا تواصل +14 يوم" value={formatNumber(pipeline.stale_14)} tone={pipeline.stale_14 ? 'warning' : 'ink'} note={`منها ${formatNumber(pipeline.stale_30)} فوق 30 يوم`} href="/crm" />
        <StatCard icon="trophy" label="تم الكسب" value={formatNumber(pipeline.won_leads)} tone="success" note={pipeline.won_value ? formatAed(pipeline.won_value) : 'صفقات مكسوبة'} href="/crm?stage=won" />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border text-sm md:grid-cols-4">
        {[
          ['التوقع المرجّح', formatAed(pipeline.weighted_forecast)],
          ['قيمة العروض المفتوحة', formatAed(pipeline.pipeline_value)],
          ['تواصل آخر 7 أيام', formatNumber(pipeline.activities_last_7_days)],
          ['بلا موظف مسؤول', formatNumber(pipeline.unassigned)],
        ].map(([k, v]) => (
          <div key={k} className="bg-surface-raised px-5 py-3.5">
            <dt className="text-xs text-foreground-muted">{k}</dt>
            <dd className="mt-0.5 font-bold tabular-nums" dir="ltr" style={{ textAlign: 'end' }}>
              {v}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title={team ? 'متابعات الفريق المستحقة' : 'متابعاتي المستحقة'}
          icon="calendar"
          action={
            <Link href={team ? '/crm?follow_up_due=1' : '/crm?follow_up_due=1&owner_id=me'} className="text-sm font-semibold text-accent-text hover:underline">
              عرض الكل ({formatNumber(due.total)})
            </Link>
          }
          bodyClassName="p-0"
        >
          {due.rows.length === 0 ? (
            <EmptyState title="لا متابعات مستحقة">أحسنت! كل المتابعات في موعدها.</EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {due.rows.slice(0, 7).map((l) => (
                <li key={l.id} className="flex items-center gap-3 px-5 py-3 hover:bg-surface/60">
                  <Avatar name={l.organization_name ?? l.contact_name} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/crm/${l.id}`} className="block truncate font-semibold hover:underline" dir="auto">
                      {l.organization_name ?? l.contact_name}
                    </Link>
                    <p className="truncate text-xs text-foreground-muted">
                      {l.next_action ?? 'بلا خطوة تالية'}
                      {team && l.owner && ` · ${l.owner.name}`}
                    </p>
                  </div>
                  <StagePill stage={l.stage} className="max-sm:hidden" />
                  <DueChip date={l.next_follow_up_on} />
                  {l.phone && (
                    <div className="flex gap-1.5 max-sm:hidden">
                      <IconLink href={whatsappHref(l.phone)} icon="whatsapp" label="واتساب" external />
                      <IconLink href={`tel:${l.phone}`} icon="phone" label="اتصال" />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="العملاء المحتملون حسب المرحلة" icon="chart">
          <ul className="grid gap-3">
            {funnel.map((s) => (
              <li key={s.stage}>
                <Link
                  href={`/crm?stage=${s.stage}`}
                  title={`${stageLabels[s.stage]}: ${s.leads} (${Math.round((s.leads / Math.max(1, pipeline.total_leads)) * 100)}%)`}
                  className="group grid grid-cols-[96px_1fr_36px] items-center gap-3 text-sm"
                >
                  <span className="truncate text-foreground-muted group-hover:text-foreground">{stageLabels[s.stage]}</span>
                  <span className="h-2.5 rounded-full bg-surface">
                    <span className="block h-2.5 rounded-e-[4px] bg-accent transition-opacity group-hover:opacity-80" style={{ width: `${Math.max(2, (s.leads / maxStage) * 100)}%` }} />
                  </span>
                  <span className="text-end font-semibold tabular-nums" dir="ltr">
                    {s.leads}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="أداء الفريق" icon="leads" bodyClassName="p-0">
          {pipeline.by_owner.length === 0 ? (
            <EmptyState icon="userOff" title="لا يوجد عملاء محتملون مسندون لموظفين بعد" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="bg-surface/70 text-xs text-foreground-muted">
                  <tr className="[&>th]:px-5 [&>th]:py-3 [&>th]:text-start [&>th]:font-semibold">
                    <th>الموظف</th>
                    <th className="w-[34%]">مفتوحة</th>
                    <th>مستحقة</th>
                    <th>تواصل 7 أيام</th>
                    <th>مكسوبة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pipeline.by_owner.map((o) => (
                    <tr key={o.user.id} className="[&>td]:px-5 [&>td]:py-3">
                      <td>
                        <Link href={`/crm?owner_id=${o.user.id}`} className="flex items-center gap-2.5 font-semibold hover:underline">
                          <Avatar name={o.user.name} className="size-8" />
                          {o.user.name}
                        </Link>
                      </td>
                      <td title={`${o.open_leads} مفتوحة من ${o.leads}`}>
                        <div className="flex items-center gap-2">
                          <span className="h-2 flex-1 rounded-full bg-surface">
                            <span className="block h-2 rounded-e-[4px] bg-accent" style={{ width: `${Math.max(2, (o.open_leads / maxOpen) * 100)}%` }} />
                          </span>
                          <span className="w-8 text-end font-semibold tabular-nums">{o.open_leads}</span>
                        </div>
                      </td>
                      <td>{o.follow_ups_due > 0 ? <span className="font-semibold text-danger">{o.follow_ups_due}</span> : <span className="text-foreground-muted">0</span>}</td>
                      <td>
                        <Link href={`/activities?user_id=${o.user.id}`} className="tabular-nums hover:underline">
                          {o.activities_last_7_days}
                        </Link>
                      </td>
                      <td className="tabular-nums">{o.won_leads}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel
          title="آخر التواصل"
          icon="activity"
          action={
            <Link href="/activities" className="text-sm font-semibold text-accent-text hover:underline">
              السجل كاملاً
            </Link>
          }
          bodyClassName="p-0"
        >
          {activities.rows.length === 0 ? (
            <EmptyState icon="activity" title="لا يوجد تواصل مسجّل بعد" />
          ) : (
            <ul className="divide-y divide-border">
              {activities.rows.slice(0, 6).map((a) => (
                <li key={a.id} className="flex gap-3 px-5 py-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-accent-subtle text-accent-text">
                    <Icon name={activityIcon[a.type]} className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate">
                      <span className="font-semibold">{a.user?.name ?? '—'}</span>
                      <span className="text-foreground-muted"> · {activityLabels[a.type]}{a.outcome ? ` · ${outcomeLabels[a.outcome]}` : ''}</span>
                    </p>
                    {a.lead && (
                      <Link href={`/crm/${a.lead.id}`} className="block truncate text-foreground-muted hover:underline" dir="auto">
                        {a.lead.organization_name ?? a.lead.contact_name}
                      </Link>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-foreground-muted">{formatDate(a.occurred_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
