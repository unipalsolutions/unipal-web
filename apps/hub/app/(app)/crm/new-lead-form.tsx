'use client';

import { useActionState } from 'react';
import type { Member } from '@unipal/api-client';
import { Button, FieldError, Input, Label, Textarea } from '@unipal/ui';
import { createLead, type FormState } from '@/lib/mutations';
import { serviceLabels, sourceLabels } from '@/lib/labels';

const select = 'h-11 w-full rounded-md border border-border-strong bg-background px-3 text-[15px]';

export function NewLeadForm({ members }: { members: Member[] }) {
  const [state, action, pending] = useActionState(createLead, {} as FormState);
  const e = state.errors ?? {};
  return (
    <details className="relative">
      <summary className="inline-flex h-11 cursor-pointer list-none items-center rounded-md bg-accent px-5 text-[15px] font-semibold text-accent-foreground hover:bg-accent-strong">
        + عميل محتمل
      </summary>
      <div className="absolute end-0 top-13 z-10 max-h-[80vh] w-[min(92vw,520px)] overflow-y-auto rounded-lg border border-border bg-surface-raised p-5 shadow-lg">
        <form action={action} className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Label>
              اسم الشخص
              <Input name="contact_name" required />
              <FieldError>{e.contact_name?.[0]}</FieldError>
            </Label>
            <Label>
              الشركة
              <Input name="organization_name" />
            </Label>
            <Label>
              الهاتف
              <Input name="phone" type="tel" dir="ltr" />
            </Label>
            <Label>
              البريد
              <Input name="email" type="email" dir="ltr" />
              <FieldError>{e.email?.[0]}</FieldError>
            </Label>
            <Label>
              المصدر
              <select name="source" className={select} defaultValue="website">
                {Object.entries(sourceLabels).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Label>
            <Label>
              اسم الحملة أو الوكالة
              <Input name="source_detail" placeholder="مثلاً Motaz Leads" />
            </Label>
            <Label>
              الموظف المسؤول
              <select name="owner_id" className={select} defaultValue="">
                <option value="">أنا</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Label>
            <Label>
              القطاع
              <Input name="industry" />
            </Label>
          </div>
          <fieldset className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <legend className="mb-1.5 font-medium">الخدمات</legend>
            {Object.entries(serviceLabels).map(([v, l]) => (
              <label key={v} className="flex items-center gap-1.5">
                <input type="checkbox" name="services" value={v} className="size-4" /> {l}
              </label>
            ))}
            <label className="flex items-center gap-1.5">
              <input type="checkbox" name="is_vic" className="size-4" /> عميل مهم (VIC)
            </label>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <Label>
              الخطوة التالية
              <Input name="next_action" />
            </Label>
            <Label>
              موعد المتابعة
              <Input name="next_follow_up_on" type="date" />
            </Label>
          </div>
          <Label>
            ملاحظات
            <Textarea name="notes" className="min-h-20" />
          </Label>
          {state.error && <p className="text-sm text-danger">{state.error}</p>}
          <Button type="submit" disabled={pending}>
            حفظ
          </Button>
        </form>
      </div>
    </details>
  );
}
