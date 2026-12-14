'use client';

import { useActionState } from 'react';
import { Button, FieldError, Input, Label, Textarea } from '@unipal/ui';
import { publishRelease, type FormState } from '@/lib/mutations';

export function PublishForm({ nextBuild }: { nextBuild: number }) {
  const [state, action, pending] = useActionState(publishRelease, {} as FormState);
  const e = state.errors ?? {};
  return (
    <form action={action} className="grid gap-4">
      <Label>
        ملف APK
        <Input name="file" type="file" accept=".apk,application/vnd.android.package-archive" required className="rounded-xl border-dashed py-2" />
        <FieldError>{e.file?.[0]}</FieldError>
      </Label>
      <div className="grid grid-cols-2 gap-3">
        <Label>
          الإصدار
          <Input name="version" placeholder="1.0.0" dir="ltr" required pattern="\d+\.\d+\.\d+" />
          <FieldError>{e.version?.[0]}</FieldError>
        </Label>
        <Label>
          رقم البناء
          <Input name="build_number" type="number" min={nextBuild} defaultValue={nextBuild} dir="ltr" required />
          <FieldError>{e.build_number?.[0]}</FieldError>
        </Label>
      </div>
      <Label>
        ما الجديد
        <Textarea name="notes" className="min-h-20" />
      </Label>
      {state.error && <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{state.error}</p>}
      {state.ok && <p className="rounded-xl bg-success/10 px-4 py-3 text-sm text-success">✓ تم رفع الإصدار.</p>}
      <Button type="submit" disabled={pending} className="rounded-xl">
        {pending ? 'جارٍ الرفع…' : 'رفع الإصدار'}
      </Button>
    </form>
  );
}
