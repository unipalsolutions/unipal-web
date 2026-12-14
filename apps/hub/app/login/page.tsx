import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Mark } from '@unipal/ui';
import { currentUser, demoLoginEnabled } from '@/lib/session';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'تسجيل الدخول' };

export default async function LoginPage() {
  if (await currentUser()) redirect('/');
  return (
    <main className="grid min-h-dvh bg-background md:grid-cols-[1fr_1.1fr]">
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Mark className="size-12 text-accent" />
          <h1 className="mt-6 text-3xl font-bold tracking-tight">أهلاً بعودتك</h1>
          <p className="mt-2 text-foreground-muted">سجّل الدخول وابدأ يومك من حيث توقفت.</p>
          <LoginForm demo={demoLoginEnabled()} />
        </div>
      </section>
      <section aria-hidden className="relative hidden overflow-hidden bg-ink-950 md:block">
        <div className="absolute -start-24 -top-24 size-96 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-32 -end-16 size-96 rounded-full bg-cobalt/25 blur-3xl" />
        <Mark className="absolute -bottom-24 -left-24 size-[520px] opacity-90" />
        <div className="relative flex h-full flex-col justify-between p-14 text-white">
          <p className="text-sm tracking-wide text-white/50">UniPal Group</p>
          <div className="max-w-md">
            <p className="text-5xl leading-[1.15] font-bold">كل علاقة ناجحة تبدأ بمتابعة.</p>
            <p className="mt-5 text-lg text-white/70">عملاؤك، ومواعيدك، وكل تواصل معهم… حاضر حين تحتاجه.</p>
          </div>
          <p className="text-sm text-white/40">© {new Date().getFullYear()} يونيبال</p>
        </div>
      </section>
    </main>
  );
}
