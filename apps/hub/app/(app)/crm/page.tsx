import type { Metadata } from 'next';
import Link from 'next/link';
import type { LeadStage } from '@unipal/api-client';
import { cn } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { Icon } from '@/components/icons';
import { Avatar, DueChip, EmptyState, IconLink, PageTitle, StagePill, selectClass, whatsappHref } from '@/components/kit';
import { Pager } from '@/components/pager';
import { getLeads, getMembers, getPipeline } from '@/lib/data';
import { sourceLabels, stageLabels } from '@/lib/labels';
import { can } from '@/lib/session';
import { NewLeadForm } from './new-lead-form';

export const metadata: Metadata = { title: 'العملاء المحتملون' };

type Props = { searchParams: Promise<{ stage?: string; owner_id?: string; search?: string; follow_up_due?: string; page?: string }> };

export default async function CrmPage({ searchParams }: Props) {
  const params = await searchParams;
  const stage = params.stage && params.stage in stageLabels ? (params.stage as LeadStage) : undefined;
  const due = params.follow_up_due === '1';
  const filters = { stage, owner_id: params.owner_id, search: params.search, follow_up_due: due ? ('1' as const) : undefined, sort: due ? ('follow_up' as const) : undefined, page: params.page };
  const [pipeline, leads, members, canManage] = await Promise.all([getPipeline(), getLeads(filters), getMembers(), can('crm.manage')]);
  const keep = { stage, owner_id: params.owner_id, search: params.search, follow_up_due: due ? '1' : undefined };
  const href = (patch: Record<string, string | undefined>) => `/crm?${new URLSearchParams(Object.entries({ ...keep, ...patch }).filter((e): e is [string, string] => !!e[1]))}`;

  return (
    <>
      <PageTitle title="العملاء المحتملون" description="كل صفوف ورقة المتابعة: المرحلة، والمسؤول، والمتابعة القادمة." actions={canManage ? <NewLeadForm members={members} /> : undefined} />
      <DemoNotice />

      <div className="mb-4 flex gap-1.5 overflow-x-auto rounded-2xl border border-border bg-surface-raised p-1.5 shadow-sm">
        {[{ stage: undefined, label: 'الكل', count: pipeline.total_leads }, ...pipeline.stages.filter((s) => s.leads > 0 || s.stage === stage).map((s) => ({ stage: s.stage, label: stageLabels[s.stage], count: s.leads }))].map((t) => (
          <Link
            key={t.label}
            href={href({ stage: t.stage })}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm whitespace-nowrap transition-colors',
              stage === t.stage ? 'bg-ink-950 font-semibold text-white' : 'text-foreground-muted hover:bg-surface hover:text-foreground',
            )}
          >
            {t.label}
            <span className={cn('rounded-full px-1.5 text-xs tabular-nums', stage === t.stage ? 'bg-white/15' : 'bg-surface')}>{t.count}</span>
          </Link>
        ))}
      </div>

      <form className="mb-4 flex flex-wrap items-center gap-2.5">
        {stage && <input type="hidden" name="stage" value={stage} />}
        <div className="relative min-w-60 flex-1 sm:max-w-sm">
          <Icon name="search" className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-5 text-foreground-muted" />
          <input name="search" type="search" defaultValue={params.search} placeholder="الاسم أو الشركة أو الهاتف" aria-label="بحث" className={cn(selectClass, 'w-full ps-11')} />
        </div>
        <select name="owner_id" defaultValue={params.owner_id ?? ''} aria-label="الموظف" className={cn(selectClass, 'min-w-40')}>
          <option value="">كل الموظفين</option>
          <option value="me">عملائي أنا</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <label className="cursor-pointer">
          <input type="checkbox" name="follow_up_due" value="1" defaultChecked={due} className="peer sr-only" />
          <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-border-strong px-4 text-sm transition peer-checked:border-danger peer-checked:bg-danger/10 peer-checked:font-semibold peer-checked:text-danger">
            <Icon name="calendar" className="size-4" /> المستحقة فقط
          </span>
        </label>
        <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink-950 px-5 text-sm font-semibold text-white hover:bg-ink-800">
          <Icon name="filter" className="size-4" /> تطبيق
        </button>
        {(params.search || params.owner_id || due) && (
          <Link href={href({ search: undefined, owner_id: undefined, follow_up_due: undefined })} className="text-sm text-foreground-muted hover:text-foreground">
            مسح الفلاتر
          </Link>
        )}
      </form>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-sm">
        {leads.rows.length === 0 ? (
          <EmptyState icon="search" title="لا نتائج">جرّب تغيير الفلاتر أو البحث.</EmptyState>
        ) : (
          <>
          <ul className="divide-y divide-border md:hidden">
            {leads.rows.map((l) => {
              const name = l.organization_name ?? l.contact_name;
              return (
                <li key={l.id} className="relative flex items-start gap-3 px-4 py-3.5">
                  <Avatar name={name} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/crm/${l.id}`} className="block truncate font-semibold after:absolute after:inset-0" dir="auto">
                      {name}
                      {l.is_vic && <span className="ms-1 text-warning">★</span>}
                    </Link>
                    <p className="truncate text-xs text-foreground-muted">
                      {l.owner?.name ?? 'بلا مسؤول'} · {l.days_since_last_contact === null ? 'لم يُتواصل' : l.days_since_last_contact === 0 ? 'تواصل اليوم' : `آخر تواصل قبل ${l.days_since_last_contact} يوم`}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <StagePill stage={l.stage} />
                      <DueChip date={l.next_follow_up_on} />
                    </div>
                  </div>
                  {l.phone && (
                    <div className="relative z-10 flex gap-1.5">
                      <IconLink href={whatsappHref(l.phone)} icon="whatsapp" label="واتساب" external />
                      <IconLink href={`tel:${l.phone}`} icon="phone" label="اتصال" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="relative hidden overflow-x-auto md:block">
            <table className="w-full min-w-[920px] text-sm">
              <thead className="bg-surface/70 text-xs text-foreground-muted">
                <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-start [&>th]:font-semibold">
                  <th>العميل</th>
                  <th>المرحلة</th>
                  <th>المصدر</th>
                  <th>المسؤول</th>
                  <th>آخر تواصل</th>
                  <th>المتابعة</th>
                  <th className="w-24">
                    <span className="sr-only">إجراءات</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {leads.rows.map((l) => {
                  const name = l.organization_name ?? l.contact_name;
                  return (
                    <tr key={l.id} className="group transition-colors hover:bg-accent-subtle/40 [&>td]:px-4 [&>td]:py-3">
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={name} />
                          <div className="min-w-0">
                            <Link href={`/crm/${l.id}`} className="flex items-center gap-1.5 font-semibold hover:underline" dir="auto">
                              {name}
                              {l.is_vic && <Icon name="star" className="size-3.5 fill-warning text-warning" />}
                            </Link>
                            <p className="truncate text-xs text-foreground-muted">
                              <span dir="ltr">{l.phone ?? l.email ?? '—'}</span>
                              {l.organization_name && l.contact_name !== l.organization_name && ` · ${l.contact_name}`}
                              <span className="font-mono"> · {l.reference}</span>
                            </p>
                            {l.data_quality === 'incomplete' && <p className="text-[11px] font-medium text-warning">بيانات ناقصة</p>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <StagePill stage={l.stage} />
                      </td>
                      <td className="text-foreground-muted">
                        <p className="whitespace-nowrap">{sourceLabels[l.source]}</p>
                        {l.source_detail && <p className="text-xs whitespace-nowrap">{l.source_detail}</p>}
                      </td>
                      <td>
                        {l.owner ? (
                          <span className="flex items-center gap-2 whitespace-nowrap">
                            <Avatar name={l.owner.name} className="size-7 text-[10px]" />
                            {l.owner.name}
                          </span>
                        ) : (
                          <span className="text-foreground-muted">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="flex items-center gap-2">
                          <span className={cn('size-2 rounded-full', l.ageing_status === 'stale_30' ? 'bg-danger' : l.ageing_status === 'stale_14' ? 'bg-warning' : l.ageing_status === 'active' ? 'bg-success' : 'bg-ink-200')} />
                          {l.days_since_last_contact === null ? 'لم يُتواصل' : l.days_since_last_contact === 0 ? 'اليوم' : `قبل ${l.days_since_last_contact} يوم`}
                        </span>
                      </td>
                      <td>
                        <DueChip date={l.next_follow_up_on} />
                      </td>
                      <td>
                        <div className="flex justify-end gap-1.5">
                          {l.phone && <IconLink href={whatsappHref(l.phone)} icon="whatsapp" label="واتساب" external />}
                          {l.phone && <IconLink href={`tel:${l.phone}`} icon="phone" label="اتصال" />}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
      <Pager path="/crm" page={leads.page} lastPage={leads.lastPage} total={leads.total} params={keep} />
    </>
  );
}
