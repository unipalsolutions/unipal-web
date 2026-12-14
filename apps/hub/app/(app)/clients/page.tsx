import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Card, Input, buttonClasses } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { PageHeader } from '@/components/page-header';
import { Pager } from '@/components/pager';
import { getClients } from '@/lib/data';
import { documentLabels, formatDate, serviceLabels } from '@/lib/labels';
import { can } from '@/lib/session';
import { NewClientForm } from './new-client-form';

export const metadata: Metadata = { title: 'العملاء' };

type Props = { searchParams: Promise<{ search?: string; expiring?: string; page?: string }> };

const expiry = (date: string | null) => {
  if (!date) return <span className="text-foreground-muted">—</span>;
  const days = Math.round((new Date(date).getTime() - Date.now()) / 86_400_000);
  return <span className={`whitespace-nowrap ${days < 0 ? 'font-semibold text-danger' : days <= 30 ? 'font-semibold text-warning' : ''}`}>{formatDate(date)}</span>;
};

// The sheet's Client Master: won leads and existing clients, with the documents that need renewing.
export default async function ClientsPage({ searchParams }: Props) {
  const params = await searchParams;
  const expiring = params.expiring === '1';
  const [clients, canManage] = await Promise.all([getClients({ search: params.search, expiring_within_days: expiring ? '30' : undefined, page: params.page }), can('crm.manage')]);

  return (
    <>
      <PageHeader title="العملاء" description="العملاء الحاليون وتواريخ انتهاء وثائقهم." actions={canManage ? <NewClientForm /> : undefined} />
      <DemoNotice />

      <form className="mb-4 flex flex-wrap items-center gap-3">
        <Input name="search" type="search" placeholder="بحث بالاسم أو رقم الرخصة" defaultValue={params.search} className="max-w-xs" aria-label="بحث" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="expiring" value="1" defaultChecked={expiring} className="size-4" />
          وثائق منتهية أو تنتهي خلال 30 يوم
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
              <th>الخدمات</th>
              <th>الرخصة التجارية</th>
              <th>الهوية</th>
              <th>الجواز</th>
              <th>التنبيه</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {clients.rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-foreground-muted">
                  لا يوجد عملاء هنا.
                </td>
              </tr>
            )}
            {clients.rows.map((c) => (
              <tr key={c.id} className="align-top hover:bg-surface [&>td]:px-4 [&>td]:py-3">
                <td dir="ltr" className="text-end font-mono text-xs whitespace-nowrap">
                  {c.reference}
                </td>
                <td>
                  <p className="font-medium">
                    {c.name} {c.is_vic && <Badge tone="warning">VIC</Badge>}
                  </p>
                  {c.client_group && <p className="text-xs text-foreground-muted">{c.client_group}</p>}
                  {c.lead_id && (
                    <Link href={`/crm/${c.lead_id}`} className="text-xs text-accent-text hover:underline">
                      سجل المبيعات
                    </Link>
                  )}
                </td>
                <td className="text-foreground-muted">{c.services.length ? c.services.map((s) => serviceLabels[s] ?? s).join('، ') : '—'}</td>
                <td>
                  {expiry(c.trade_licence_expires_on)}
                  {c.trade_licence_no && (
                    <p className="text-xs text-foreground-muted" dir="ltr">
                      {c.trade_licence_no}
                    </p>
                  )}
                </td>
                <td>{expiry(c.emirates_id_expires_on)}</td>
                <td>{expiry(c.passport_expires_on)}</td>
                <td>
                  {c.next_expiry &&
                    (c.next_expiry.days_left < 0 ? (
                      <Badge tone="danger" className="whitespace-nowrap">{documentLabels[c.next_expiry.document]} منتهية</Badge>
                    ) : c.next_expiry.days_left <= 30 ? (
                      <Badge tone="warning" className="whitespace-nowrap">
                        {documentLabels[c.next_expiry.document]} بعد {c.next_expiry.days_left} يوم
                      </Badge>
                    ) : null)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Pager path="/clients" page={clients.page} lastPage={clients.lastPage} total={clients.total} params={{ search: params.search, expiring: expiring ? '1' : undefined }} />
    </>
  );
}
