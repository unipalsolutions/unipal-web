import type { Metadata } from 'next';
import Link from 'next/link';
import type { Client } from '@unipal/api-client';
import { cn } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { Icon } from '@/components/icons';
import { Avatar, EmptyState, IconLink, PageTitle, whatsappHref } from '@/components/kit';
import { Pager } from '@/components/pager';
import { getClients } from '@/lib/data';
import { documentLabels, formatDate, serviceLabels } from '@/lib/labels';
import { can } from '@/lib/session';
import { NewClientForm } from './new-client-form';

export const metadata: Metadata = { title: 'العملاء' };

type Props = { searchParams: Promise<{ search?: string; expiring?: string; page?: string }> };

const daysLeft = (date: string) => Math.round((new Date(date).getTime() - Date.now()) / 86_400_000);

function Expiry({ date }: { date: string | null }) {
  if (!date) return <span className="text-foreground-muted">—</span>;
  const days = daysLeft(date);
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap', days < 0 ? 'font-semibold text-danger' : days <= 30 ? 'font-semibold text-warning' : '')}>
      {days <= 30 && <span className={cn('size-1.5 rounded-full', days < 0 ? 'bg-danger' : 'bg-warning')} />}
      {formatDate(date)}
    </span>
  );
}

function Alert({ client }: { client: Client }) {
  const next = client.next_expiry;
  if (!next || next.days_left > 30) return <span className="inline-flex items-center gap-1 text-xs text-success"><Icon name="check" className="size-3.5" /> سليم</span>;
  const expired = next.days_left < 0;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', expired ? 'bg-danger/10 text-danger' : 'bg-warning/12 text-warning')}>
      <Icon name="alert" className="size-3.5" />
      {documentLabels[next.document]} {expired ? 'منتهية' : `بعد ${next.days_left} يوم`}
    </span>
  );
}

// The sheet's Client Master: won leads and existing clients, with the documents that need renewing.
export default async function ClientsPage({ searchParams }: Props) {
  const params = await searchParams;
  const expiring = params.expiring === '1';
  const [clients, canManage] = await Promise.all([getClients({ search: params.search, expiring_within_days: expiring ? '30' : undefined, page: params.page }), can('crm.manage')]);

  return (
    <>
      <PageTitle title="العملاء" description="العملاء الحاليون وتواريخ انتهاء وثائقهم." actions={canManage ? <NewClientForm /> : undefined} />
      <DemoNotice />

      <form className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface-raised p-3 shadow-sm">
        <label className="relative min-w-60 flex-1">
          <Icon name="search" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-foreground-muted" />
          <input name="search" type="search" placeholder="بحث بالاسم أو رقم الرخصة" defaultValue={params.search} aria-label="بحث" className="h-11 w-full rounded-xl border border-border-strong bg-background ps-9 pe-3 text-[15px] focus:outline-2 focus:outline-focus-ring" />
        </label>
        <label>
          <input type="checkbox" name="expiring" value="1" defaultChecked={expiring} className="peer sr-only" />
          <span className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-strong px-4 text-sm font-medium peer-checked:border-warning peer-checked:bg-warning/12 peer-checked:text-warning peer-focus-visible:outline-2 peer-focus-visible:outline-focus-ring">
            <Icon name="alert" className="size-4" /> وثائق تنتهي خلال 30 يوم
          </span>
        </label>
        <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink-950 px-4 text-[15px] font-semibold text-white hover:bg-ink-800">
          تطبيق
        </button>
        {(params.search || expiring) && (
          <Link href="/clients" className="px-2 text-sm text-foreground-muted hover:text-foreground">
            مسح الفلاتر
          </Link>
        )}
      </form>

      <section className="relative overflow-x-auto rounded-2xl border border-border bg-surface-raised shadow-sm">
        {clients.rows.length === 0 ? (
          <EmptyState icon="clients" title="لا يوجد عملاء هنا">
            حوّل عميلاً محتملاً إلى عميل من صفحته، أو غيّر البحث.
          </EmptyState>
        ) : (
          <table className="w-full min-w-[960px] text-sm">
            <thead className="bg-surface/70 text-xs text-foreground-muted">
              <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-start [&>th]:font-semibold">
                <th>العميل</th>
                <th>الخدمات</th>
                <th>الرخصة التجارية</th>
                <th>الهوية</th>
                <th>الجواز</th>
                <th>التنبيه</th>
                <th className="w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {clients.rows.map((c) => (
                <tr key={c.id} className="align-middle transition hover:bg-surface/60 [&>td]:px-4 [&>td]:py-3.5">
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} />
                      <div className="min-w-0">
                        <p className="font-semibold" dir="auto">
                          {c.name} {c.is_vic && <span className="text-warning" title="VIC">★</span>}
                        </p>
                        <p className="text-xs text-foreground-muted">
                          <span className="font-mono" dir="ltr">{c.reference}</span>
                          {c.client_group && ` · ${c.client_group}`}
                          {c.lead_id && (
                            <>
                              {' · '}
                              <Link href={`/crm/${c.lead_id}`} className="text-accent-text hover:underline">
                                سجل المبيعات
                              </Link>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex max-w-56 flex-wrap gap-1">
                      {c.services.length
                        ? c.services.map((s) => (
                            <span key={s} className="rounded-md bg-surface px-1.5 py-0.5 text-xs">
                              {serviceLabels[s] ?? s}
                            </span>
                          ))
                        : '—'}
                    </div>
                  </td>
                  <td>
                    <Expiry date={c.trade_licence_expires_on} />
                    {c.trade_licence_no && (
                      <p className="text-xs text-foreground-muted" dir="ltr" style={{ textAlign: 'start' }}>
                        {c.trade_licence_no}
                      </p>
                    )}
                  </td>
                  <td>
                    <Expiry date={c.emirates_id_expires_on} />
                  </td>
                  <td>
                    <Expiry date={c.passport_expires_on} />
                  </td>
                  <td>
                    <Alert client={c} />
                  </td>
                  <td>
                    {c.phone && (
                      <div className="flex gap-1.5">
                        <IconLink href={whatsappHref(c.phone)} icon="whatsapp" label="واتساب" external />
                        <IconLink href={`tel:${c.phone}`} icon="phone" label="اتصال" />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <Pager path="/clients" page={clients.page} lastPage={clients.lastPage} total={clients.total} params={{ search: params.search, expiring: expiring ? '1' : undefined }} />
    </>
  );
}
