import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Card, CardTitle } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { PageHeader } from '@/components/page-header';
import { getLead, getMembers } from '@/lib/data';
import { activityLabels, formatAed, formatDate, languageLabels, lostReasonLabels, outcomeLabels, serviceLabels, sourceLabels, stageLabels, stageTone } from '@/lib/labels';
import { can } from '@/lib/session';
import { ActivityForm, ConvertButton, LeadForm } from './forms';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lead = await getLead((await params).id);
  return { title: lead?.organization_name ?? lead?.contact_name ?? 'عميل محتمل' };
}

export default async function LeadPage({ params }: Props) {
  const lead = await getLead((await params).id);
  if (!lead) notFound();
  const [canManage, members] = await Promise.all([can('crm.manage'), getMembers()]);

  const facts: [string, ReactNode][] = [
    ['الشخص', lead.contact_name],
    ['الهاتف', lead.phone ? <a href={`tel:${lead.phone}`} dir="ltr" className="hover:underline">{lead.phone}</a> : '—'],
    ['واتساب', lead.phone ? <a href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="text-accent-text hover:underline">فتح المحادثة</a> : '—'],
    ['البريد', lead.email ? <span dir="ltr">{lead.email}</span> : '—'],
    ['اللغة', lead.preferred_language ? languageLabels[lead.preferred_language] : '—'],
    ['المصدر', lead.source_detail ? `${sourceLabels[lead.source]} · ${lead.source_detail}` : sourceLabels[lead.source]],
    ['القطاع', lead.industry ?? '—'],
    ['الخدمات', lead.services.length ? lead.services.map((s) => serviceLabels[s] ?? s).join('، ') : '—'],
    ['مجموعة العميل', lead.client_group ?? '—'],
    ['قيمة العرض', <span dir="ltr">{formatAed(lead.proposal_value)}</span>],
    ['الاحتمال', `${lead.probability}% · المرجّح ${formatAed(lead.weighted_value)}`],
    ['الاجتماعات', lead.meetings_count ? `${lead.meetings_count} · آخرها ${formatDate(lead.meeting_held_on)}` : '—'],
    ['الخطوة التالية', lead.next_action ?? '—'],
    ['موعد المتابعة', formatDate(lead.next_follow_up_on)],
    ['آخر تواصل', lead.days_since_last_contact === null ? '—' : lead.days_since_last_contact === 0 ? 'اليوم' : `قبل ${lead.days_since_last_contact} يوم`],
    ['في المرحلة منذ', lead.days_in_stage === 0 ? 'اليوم' : `${lead.days_in_stage} يوم`],
    ['أُضيف', formatDate(lead.created_at)],
  ];

  return (
    <>
      <Link href="/crm" className="mb-4 inline-block text-sm text-foreground-muted hover:text-foreground">
        → العملاء المحتملون
      </Link>
      <PageHeader
        title={lead.organization_name ?? lead.contact_name}
        description={`${lead.reference} · ${lead.owner?.name ?? 'بلا مسؤول'}`}
        actions={
          <div className="flex items-center gap-2">
            {lead.is_vic && <Badge tone="warning">VIC</Badge>}
            {lead.data_quality === 'incomplete' && <Badge tone="warning">بيانات ناقصة</Badge>}
            <Badge tone={stageTone(lead.stage)}>{stageLabels[lead.stage]}</Badge>
            {canManage && lead.stage !== 'excluded' && <ConvertButton leadId={lead.id} won={lead.stage === 'won'} />}
          </div>
        }
      />
      <DemoNotice />

      <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <div className="grid content-start gap-6">
          <Card>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-foreground-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              {lead.lost_reason && (
                <>
                  <dt className="text-foreground-muted">السبب</dt>
                  <dd>{lostReasonLabels[lead.lost_reason]}</dd>
                </>
              )}
            </dl>
            {lead.message && (
              <div className="mt-5 rounded-md bg-surface p-3 text-sm">
                <p className="mb-1 text-xs font-semibold text-foreground-muted">رسالة من الموقع</p>
                {lead.message}
              </div>
            )}
          </Card>
          {canManage && <LeadForm lead={lead} members={members} />}
        </div>

        <Card>
          <CardTitle>سجل التواصل</CardTitle>
          {canManage && <ActivityForm leadId={lead.id} />}
          <ol className="mt-5 grid gap-4">
            {(lead.activities ?? []).length === 0 && <li className="text-sm text-foreground-muted">لا يوجد تواصل مسجّل بعد.</li>}
            {(lead.activities ?? []).map((a) => (
              <li key={a.id} className="border-s-2 border-accent ps-4">
                <p className="text-sm font-semibold">
                  {activityLabels[a.type]}
                  {a.outcome && <span className="ms-2 font-normal text-foreground-muted">· {outcomeLabels[a.outcome]}</span>}
                </p>
                <p className="text-xs text-foreground-muted">
                  {formatDate(a.occurred_at)} · {a.user?.name ?? '—'}
                  {a.next_follow_up_on && ` · المتابعة ${formatDate(a.next_follow_up_on)}`}
                </p>
                {a.next_step && <p className="mt-1 text-sm">الخطوة التالية: {a.next_step}</p>}
                {a.notes && <p className="mt-1 text-sm whitespace-pre-line text-foreground-muted">{a.notes}</p>}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}
