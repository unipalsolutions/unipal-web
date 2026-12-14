import type { Metadata } from 'next';
import { DemoNotice } from '@/components/demo-notice';
import { Icon } from '@/components/icons';
import { PageTitle, Panel } from '@/components/kit';
import { getLatestRelease } from '@/lib/data';
import { formatDate } from '@/lib/labels';
import { accessibleCompanies } from '@/lib/session';
import { PublishForm } from './publish-form';

export const metadata: Metadata = { title: 'تنزيل التطبيق' };
// The download link is signed for 30 minutes, so never serve a cached page.
export const dynamic = 'force-dynamic';

const steps = ['افتح هذه الصفحة من جوالك واضغط «تنزيل التطبيق».', 'افتح الملف بعد التنزيل، واسمح بالتثبيت من هذا المصدر إذا طلب الجوال ذلك.', 'سجّل الدخول بنفس بريدك وكلمة مرورك في اللوحة.'];

export default async function AppsPage() {
  const [release, companies] = await Promise.all([getLatestRelease('android'), accessibleCompanies()]);
  const canPublish = !!companies.find((c) => c.is_parent)?.abilities?.includes('apps.publish');

  return (
    <>
      <PageTitle title="تطبيق الجوال" description="تطبيق Android لفريق المبيعات، بالعربية والإنجليزية، ويعمل بنفس حسابك في اللوحة." />
      <DemoNotice />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-6">
          <section className="relative overflow-hidden rounded-2xl bg-ink-950 p-6 text-white shadow-sm md:p-8">
            <div aria-hidden className="absolute -end-16 -top-16 size-64 rounded-full bg-accent/25 blur-3xl" />
            <div className="relative flex flex-wrap items-center gap-6">
              <span className="grid size-16 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <Icon name="download" className="size-8" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-white/60">Android</p>
                <h2 className="text-2xl font-bold">UniPal للمبيعات</h2>
                <p className="mt-1 text-sm text-white/70">
                  {release ? (
                    <>
                      الإصدار <span dir="ltr">{release.version}</span> · {(release.size / 1048576).toFixed(1)} MB · {formatDate(release.published_at)}
                    </>
                  ) : (
                    'لم يُرفع أي إصدار بعد.'
                  )}
                </p>
              </div>
              {release ? (
                <a href={release.download_url} className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-6 font-semibold text-accent-foreground shadow-lg hover:bg-accent-strong">
                  <Icon name="download" className="size-5" /> تنزيل التطبيق
                </a>
              ) : (
                <span aria-disabled className="inline-flex h-12 cursor-not-allowed items-center gap-2 rounded-xl bg-white/10 px-6 font-semibold text-white/50">
                  <Icon name="download" className="size-5" /> تنزيل التطبيق
                </span>
              )}
            </div>
            {release?.notes && (
              <div className="relative mt-6 rounded-xl bg-white/5 p-4 text-sm ring-1 ring-white/10">
                <p className="mb-1 font-semibold">ما الجديد</p>
                <p className="whitespace-pre-line text-white/75">{release.notes}</p>
              </div>
            )}
          </section>

          <Panel title="طريقة التثبيت" icon="check">
            <ol className="grid gap-4">
              {steps.map((s, i) => (
                <li key={s} className="flex items-start gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-subtle text-sm font-bold text-accent-text">{i + 1}</span>
                  <p className="pt-0.5 text-[15px]">{s}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        {canPublish && (
          <Panel title="رفع إصدار جديد" icon="send">
            <p className="mb-4 text-sm text-foreground-muted">للمدير فقط. رقم البناء يجب أن يكون أكبر من الإصدار الحالي{release ? ` (${release.build_number})` : ''}.</p>
            <PublishForm nextBuild={(release?.build_number ?? 0) + 1} />
          </Panel>
        )}
      </div>
    </>
  );
}
