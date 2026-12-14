import type { Metadata } from 'next';
import Link from 'next/link';
import type { LeadStage } from '@unipal/api-client';
import { Badge, Card, Input, buttonClasses } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { PageHeader } from '@/components/page-header';
import { Pager } from '@/components/pager';
import { getLeads, getMembers, getPipeline } from '@/lib/data';
import { ageingLabels, formatDate, sourceLabels, stageLabels, stageTone, today } from '@/lib/labels';
import { can } from '@/lib/session';
import { NewLeadForm } from './new-lead-form';

export const metadata: Metadata = { title: 'العملاء المحتملون' };

type Props = { searchParams: Promise<{ stage?: string; owner_id?: string; search?: string; follow_up_due?: string; page?: string }> };

const select = 'h-11 rounded-md border border-border-strong bg-background px-3 text-[15px]';

export default async function CrmPage({ searchParams }: Props) {
  const params = await searchParams;
  const stage = params.stage && params.stage in stageLabels ? (params.stage as LeadStage) : undefined;
  const filters = { stage, owner_id: params.owner_id, search: params.search, follow_up_due: params.follow_up_due === '1' ? ('1' as const) : undefined, page: params.page };
  const [pipeline, leads, members, canManage] = await Promise.all([getPipeline(), getLeads(filters), getMembers(), can('crm.manage')]);
  const keep = { ...filters, page: undefined };
  const stageHref = (s?: string) => `/crm?${new URLSearchParams(Object.entries({ ...keep, stage: s }).filter((e): e is [string, string] => !!e[1]))}`;

  return (
    <>
      <PageHeader title="العملاء المحتملون" description="كل صفوف ورقة المتابعة، مع المرحلة والمتابعة القادمة." actions={canManage ? <NewLeadForm members={members} /> : undefined} />
      <DemoNotice />

      <nav aria-label="المراحل" className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <Link href={stageHref()} className={buttonClasses({ variant: stage ? 'ghost' : 'outline', size: 'sm' })}>
          الكل <span className="text-foreground-muted">{pipeline.total_leads}</span>
        </Link>
        {pipeline.stages
          .filter((s) => s.leads > 0 || s.stage === stage)
          .map((s) => (
            <Link key={s.stage} href={stageHref(s.stage)} className={buttonClasses({ variant: stage === s.stage ? 'outline' : 'ghost', size: 'sm' })}>
              {stageLabels[s.stage]}
              <span className="text-foreground-muted">{s.leads}</span>
            </Link>
          ))}
      </nav>

      <form className="mb-4 flex flex-wrap items-center gap-3">
        {stage && <input type="hidden" name="stage" value={stage} />}
        <label className="sr-only" htmlFor="search">
          بحث
        </label>
        <Input id="search" name="search" type="search" placeholder="بحث بالاسم أو الشركة أو الهاتف" defaultValue={params.search} className="max-w-xs" />
        <label className="sr-only" htmlFor="owner_id">
          الموظف
        </label>
        <select id="owner_id" name="owner_id" defaultValue={params.owner_id ?? ''} className={select}>
          <option value="">كل الموظفين</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="follow_up_due" value="1" defaultChecked={filters.follow_up_due === '1'} className="size-4" />
          المتابعات المستحقة فقط
        </label>
        <button type="submit" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          تطبيق
        </button>
      </form>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="border-b border-border text-foreground-muted">
            <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-start [&>th]:font-medium">
              <th>المرجع</th>
              <th>العميل</th>
              <th>الهاتف</th>
              <th>المرحلة</th>
              <th>المصدر</th>
              <th>الموظف</th>
              <th>آخر تواصل</th>
              <th>المتابعة القادمة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {leads.rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-foreground-muted">
                  لا يوجد عملاء محتملون بهذه الفلاتر.
                </td>
              </tr>
            )}
            {leads.rows.map((l) => (
              <tr key={l.id} className="hover:bg-surface [&>td]:px-4 [&>td]:py-3">
                <td dir="ltr" className="text-end font-mono text-xs whitespace-nowrap">
                  <Link href={`/crm/${l.id}`} className="text-accent-text hover:underline">
                    {l.reference}
                  </Link>
                </td>
                <td>
                  <Link href={`/crm/${l.id}`} dir="auto" className="font-medium hover:underline">
                    {l.organization_name ?? l.contact_name}
                  </Link>
                  {l.organization_name && l.organization_name !== l.contact_name && <p className="text-xs text-foreground-muted">{l.contact_name}</p>}
                  {l.data_quality === 'incomplete' && <p className="text-[11px] text-warning">بيانات ناقصة</p>}
                </td>
                <td dir="ltr" className="text-end whitespace-nowrap text-foreground-muted">
                  {l.phone ?? '—'}
                </td>
                <td>
                  <Badge tone={stageTone(l.stage)} className="whitespace-nowrap">{stageLabels[l.stage]}</Badge>
                </td>
                <td className="text-foreground-muted">{l.source_detail ?? sourceLabels[l.source]}</td>
                <td className="text-foreground-muted">{l.owner?.name ?? '—'}</td>
                <td className={`whitespace-nowrap ${l.ageing_status === 'stale_30' ? 'text-danger' : l.ageing_status === 'stale_14' ? 'text-warning' : 'text-foreground-muted'}`}>
                  {l.days_since_last_contact === null ? '—' : l.days_since_last_contact === 0 ? 'اليوم' : `قبل ${l.days_since_last_contact} يوم`}
                  {ageingLabels[l.ageing_status] && l.ageing_status !== 'active' && <span className="sr-only"> ({ageingLabels[l.ageing_status]})</span>}
                </td>
                <td className={`whitespace-nowrap ${l.next_follow_up_on && l.next_follow_up_on <= today() ? 'font-semibold text-danger' : ''}`}>{formatDate(l.next_follow_up_on)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Pager path="/crm" page={leads.page} lastPage={leads.lastPage} total={leads.total} params={keep} />
    </>
  );
}
