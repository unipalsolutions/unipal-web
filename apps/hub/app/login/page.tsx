import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Mark } from '@unipal/ui';
import { currentUser, demoLoginEnabled } from '@/lib/session';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'تسجيل الدخول' };

const points = ['متابعاتك المستحقة اليوم في أول الصفحة', 'سجل التواصل مع كل عميل في مكان واحد', 'تنبيهات انتهاء وثائق العملاء', 'تطبيق Android بنفس الحساب'];

export default async function LoginPage() {
  if (await currentUser()) redirect('/');
  return (
    <main className="grid min-h-dvh bg-background md:grid-cols-[1fr_1.1fr]">
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Mark className="size-12 text-accent" />
          <h1 className="mt-6 text-3xl font-bold tracking-tight">أهلاً بك</h1>
          <p className="mt-2 text-foreground-muted">سجّل الدخول بحساب الشركة للوصول إلى لوحة المبيعات.</p>
          <LoginForm demo={demoLoginEnabled()} />
        </div>
      </section>
      <section aria-hidden className="relative hidden overflow-hidden bg-ink-950 text-white md:flex md:items-center">
        <div className="absolute -start-24 -top-24 size-96 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-32 -end-16 size-96 rounded-full bg-cobalt/25 blur-3xl" />
        <Mark className="absolute -bottom-24 -left-24 size-[520px] text-white/5" />
        <div className="relative p-14">
          <p className="max-w-[16ch] text-4xl leading-tight font-bold">كل عملائك ومتابعاتك في مكان واحد</p>
          <ul className="mt-8 grid gap-4">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-white/80">
                <span className="grid size-6 place-items-center rounded-full bg-white/10 text-xs">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
