import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoNotice } from '@/components/demo-notice';
import { Icon } from '@/components/icons';
import { activityIcon, Avatar, DueChip, Panel, StagePill, whatsappHref } from '@/components/kit';
import { getLead, getMembers } from '@/lib/data';
import { activityLabels, formatAed, formatDate, languageLabels, lostReasonLabels, outcomeLabels, serviceLabels, sourceLabels } from '@/lib/labels';
import { can } from '@/lib/session';
import { ActivityForm, ConvertButton, EditLead } from './forms';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lead = await getLead((await params).id);
  return { title: lead?.organization_name ?? lead?.contact_name ?? 'عميل محتمل' };
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-3 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-start justify-between gap-4">
          <dt className="shrink-0 text-foreground-muted">{k}</dt>
          <dd className="text-end font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function LeadPage({ params }: Props) {
  const lead = await getLead((await params).id);
  if (!lead) notFound();
  const [canManage, members] = await Promise.all([can('crm.manage'), getMembers()]);
  const name = lead.organization_name ?? lead.contact_name;
  const activities = lead.activities ?? [];

  const summary: [string, ReactNode][] = [
    ['المتابعة القادمة', <DueChip key="d" date={lead.next_follow_up_on} />],
    ['آخر تواصل', lead.days_since_last_contact === null ? 'لم يُتواصل بعد' : lead.days_since_last_contact === 0 ? 'اليوم' : `قبل ${lead.days_since_last_contact} يوم`],
    ['في هذه المرحلة', lead.days_in_stage === 0 ? 'منذ اليوم' : `${lead.days_in_stage} يوم`],
    ['قيمة العرض', <span key="v" dir="ltr">{formatAed(lead.proposal_value)}</span>],
  ];

  return (
    <>
      <Link href="/crm" className="mb-4 inline-flex items-center gap-1 text-sm text-foreground-muted hover:text-foreground">
        <Icon name="chevron" className="size-4 rotate-180" /> العملاء المحتملون
      </Link>
      <DemoNotice />

      <section className="overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-sm">
        <div className="flex flex-wrap items-center gap-5 p-5 md:p-6">
          <Avatar name={name} className="size-16 text-lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight" dir="auto">
                {name}
              </h1>
              <StagePill stage={lead.stage} />
              {lead.is_vic && <span className="rounded-full bg-warning/12 px-2.5 py-1 text-xs font-bold text-warning">★ VIC</span>}
              {lead.data_quality === 'incomplete' && <span className="rounded-full bg-warning/12 px-2.5 py-1 text-xs font-semibold text-warning">بيانات ناقصة</span>}
            </div>
            <p className="mt-1 text-sm text-foreground-muted">
              {lead.organization_name && lead.contact_name !== lead.organization_name && `${lead.contact_name} · `}
              <span className="font-mono">{lead.reference}</span> · {lead.owner?.name ?? 'بلا مسؤول'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {lead.phone && (
              <>
                <a href={whatsappHref(lead.phone)} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-success px-4 text-[15px] font-semibold text-white hover:opacity-90">
                  <Icon name="whatsapp" className="size-4" /> واتساب
                </a>
                <a href={`tel:${lead.phone}`} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border-strong px-4 text-[15px] font-semibold hover:bg-surface">
                  <Icon name="phone" className="size-4" /> اتصال
                </a>
              </>
            )}
            {canManage && <EditLead lead={lead} members={members} />}
            {canManage && lead.stage !== 'excluded' && <ConvertButton leadId={lead.id} won={lead.stage === 'won'} />}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-px border-t border-border bg-border md:grid-cols-4">
          {summary.map(([k, v]) => (
            <div key={k} className="bg-surface-raised px-5 py-3.5">
              <dt className="text-xs text-foreground-muted">{k}</dt>
              <dd className="mt-1 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="grid content-start gap-6">
          {canManage && (
            <Panel title="تسجيل تواصل" icon="send">
              <ActivityForm leadId={lead.id} />
            </Panel>
          )}
          <Panel title={`سجل التواصل (${activities.length})`} icon="activity">
            {activities.length === 0 ? (
              <p className="text-sm text-foreground-muted">لا يوجد تواصل مسجّل بعد.</p>
            ) : (
              <ol className="relative grid gap-5 before:absolute before:inset-y-2 before:start-4 before:w-px before:bg-border">
                {activities.map((a) => (
                  <li key={a.id} className="relative flex gap-4">
                    <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-accent-subtle text-accent-text ring-4 ring-surface-raised">
                      <Icon name={activityIcon[a.type]} className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1 rounded-xl bg-surface/60 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold">
                          {activityLabels[a.type]}
                          {a.outcome && <span className="ms-2 rounded-full bg-surface-raised px-2 py-0.5 text-xs font-medium text-foreground-muted">{outcomeLabels[a.outcome]}</span>}
                        </p>
                        <p className="text-xs text-foreground-muted">
                          {a.user?.name ?? '—'} · {formatDate(a.occurred_at)}
                        </p>
                      </div>
                      {a.next_step && <p className="mt-1.5 text-sm">← {a.next_step}</p>}
                      {a.notes && <p className="mt-1 text-sm whitespace-pre-line text-foreground-muted">{a.notes}</p>}
                      {a.next_follow_up_on && <p className="mt-1.5 text-xs text-foreground-muted">المتابعة: {formatDate(a.next_follow_up_on)}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        <div className="grid content-start gap-6">
          <Panel title="بيانات التواصل" icon="leads">
            <Facts
              rows={[
                ['الشخص', lead.contact_name],
                ['الهاتف', lead.phone ? <span dir="ltr">{lead.phone}</span> : '—'],
                ['البريد', lead.email ? <span dir="ltr">{lead.email}</span> : '—'],
                ['اللغة', lead.preferred_language ? languageLabels[lead.preferred_language] : '—'],
                ['القطاع', lead.industry ?? '—'],
                ['المصدر', lead.source_detail ? `${sourceLabels[lead.source]} · ${lead.source_detail}` : sourceLabels[lead.source]],
                ['مجموعة العميل', lead.client_group ?? '—'],
              ]}
            />
          </Panel>
          <Panel title="الصفقة" icon="trophy">
            <Facts
              rows={[
                ['الخدمات', lead.services.length ? lead.services.map((s) => serviceLabels[s] ?? s).join('، ') : '—'],
                ['الاحتمال', `${lead.probability}%`],
                ['القيمة المرجّحة', <span key="w" dir="ltr">{formatAed(lead.weighted_value)}</span>],
                ['الاجتماعات', lead.meetings_count ? `${lead.meetings_count} · آخرها ${formatDate(lead.meeting_held_on)}` : '—'],
                ['إرسال العرض', formatDate(lead.proposal_sent_on)],
                ['الخطوة التالية', lead.next_action ?? '—'],
                ...(lead.lost_reason ? ([['السبب', lostReasonLabels[lead.lost_reason]]] as [string, ReactNode][]) : []),
                ['أُضيف', formatDate(lead.created_at)],
              ]}
            />
          </Panel>
          {(lead.notes || lead.message) && (
            <Panel title="ملاحظات" icon="note">
              {lead.message && (
                <div className="mb-3 rounded-xl bg-surface p-3 text-sm">
                  <p className="mb-1 text-xs font-semibold text-foreground-muted">رسالة من الموقع</p>
                  {lead.message}
                </div>
              )}
              {lead.notes && <p className="text-sm whitespace-pre-line text-foreground-muted">{lead.notes}</p>}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
