'use client';

import { useActionState, useEffect, useRef } from 'react';
import { Button, FieldError, Input, Label, Textarea } from '@unipal/ui';
import { createClient, type FormState } from '@/lib/mutations';
import { serviceLabels } from '@/lib/labels';

export function NewClientForm() {
  const [state, action, pending] = useActionState(createClient, {} as FormState);
  const details = useRef<HTMLDetailsElement>(null);
  const e = state.errors ?? {};
  useEffect(() => {
    if (state.ok && details.current) details.current.open = false;
  }, [state]);
  return (
    <details ref={details} className="relative">
      <summary className="inline-flex h-11 cursor-pointer list-none items-center rounded-md bg-accent px-5 text-[15px] font-semibold text-accent-foreground hover:bg-accent-strong">
        + عميل
      </summary>
      <div className="absolute end-0 top-13 z-10 max-h-[80vh] w-[min(92vw,520px)] overflow-y-auto rounded-lg border border-border bg-surface-raised p-5 shadow-lg">
        <form action={action} className="grid gap-3">
          <Label>
            اسم الشركة
            <Input name="name" required />
            <FieldError>{e.name?.[0]}</FieldError>
          </Label>
          <div className="grid grid-cols-2 gap-3">
            <Label>
              الشخص المسؤول
              <Input name="contact_name" />
            </Label>
            <Label>
              الهاتف
              <Input name="phone" type="tel" dir="ltr" />
            </Label>
            <Label>
              البريد
              <Input name="email" type="email" dir="ltr" />
            </Label>
            <Label>
              رقم الرخصة التجارية
              <Input name="trade_licence_no" dir="ltr" />
            </Label>
            <Label>
              انتهاء الرخصة
              <Input name="trade_licence_expires_on" type="date" />
            </Label>
            <Label>
              انتهاء الهوية
              <Input name="emirates_id_expires_on" type="date" />
            </Label>
            <Label>
              انتهاء الجواز
              <Input name="passport_expires_on" type="date" />
            </Label>
            <Label>
              مجموعة العميل
              <Input name="client_group" />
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
              <input type="checkbox" name="is_vic" className="size-4" /> VIC
            </label>
          </fieldset>
          <Label>
            ملاحظات
            <Textarea name="notes" className="min-h-20" placeholder="لا تكتب كلمات مرور هنا." />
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
