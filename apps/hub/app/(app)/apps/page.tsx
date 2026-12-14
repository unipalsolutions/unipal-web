import type { Metadata } from 'next';
import { Card, CardTitle, buttonClasses } from '@unipal/ui';
import { DemoNotice } from '@/components/demo-notice';
import { PageHeader } from '@/components/page-header';
import { getLatestRelease } from '@/lib/data';
import { formatDate } from '@/lib/labels';
import { accessibleCompanies } from '@/lib/session';
import { PublishForm } from './publish-form';

export const metadata: Metadata = { title: 'تنزيل التطبيق' };
// The download link is signed for 30 minutes, so never serve a cached page.
export const dynamic = 'force-dynamic';

export default async function AppsPage() {
  const [release, companies] = await Promise.all([getLatestRelease('android'), accessibleCompanies()]);
  const canPublish = !!companies.find((c) => c.is_parent)?.abilities?.includes('apps.publish');

  return (
    <>
      <PageHeader title="تنزيل التطبيق" description="تطبيق Android لفريق المبيعات، يعمل بنفس حسابك في اللوحة." />
      <DemoNotice />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Card className="flex flex-col gap-5">
          <div>
            <CardTitle>Android</CardTitle>
            {release ? (
              <p className="mt-1 text-sm text-foreground-muted">
                الإصدار <span dir="ltr">{release.version}</span> · {(release.size / 1048576).toFixed(1)} MB · {formatDate(release.published_at)}
              </p>
            ) : (
              <p className="mt-1 text-sm text-foreground-muted">لم يُرفع أي إصدار بعد.</p>
            )}
          </div>
          {release ? (
            <a href={release.download_url} className={buttonClasses({ size: 'lg', className: 'w-fit' })}>
              تنزيل التطبيق (APK)
            </a>
          ) : (
            <span className={buttonClasses({ size: 'lg', variant: 'outline', className: 'w-fit cursor-not-allowed opacity-60' })} aria-disabled>
              تنزيل التطبيق (APK)
            </span>
          )}
          {release?.notes && <p className="rounded-md bg-surface p-3 text-sm whitespace-pre-line">{release.notes}</p>}
          <div className="text-sm text-foreground-muted">
            <p className="mb-1 font-semibold text-foreground">طريقة التثبيت</p>
            <ol className="list-decimal space-y-1 ps-5">
              <li>افتح هذه الصفحة من جوالك واضغط «تنزيل التطبيق».</li>
              <li>افتح الملف بعد التنزيل، واسمح بالتثبيت من هذا المصدر إذا طلب الجوال ذلك.</li>
              <li>سجّل الدخول بنفس بريدك وكلمة مرورك في اللوحة.</li>
            </ol>
          </div>
        </Card>

        {canPublish && (
          <Card>
            <CardTitle>رفع إصدار جديد</CardTitle>
            <p className="mt-1 text-sm text-foreground-muted">للمدير فقط. رقم البناء يجب أن يكون أكبر من الإصدار الحالي{release ? ` (${release.build_number})` : ''}.</p>
            <PublishForm nextBuild={(release?.build_number ?? 0) + 1} />
          </Card>
        )}
      </div>
    </>
  );
}
