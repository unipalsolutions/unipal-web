'use client';

import { useActionState, useEffect } from 'react';
import { Button, FieldError, Input, Label, Textarea } from '@unipal/ui';
import { Drawer, FormSection, useCloseDrawer } from '@/components/drawer';
import { createClient, type FormState } from '@/lib/mutations';
import { ServiceChecks } from '../crm/new-lead-form';

function Fields() {
  const [state, action, pending] = useActionState(createClient, {} as FormState);
  const close = useCloseDrawer();
  const e = state.errors ?? {};
  useEffect(() => {
    if (state.ok) close();
  }, [state, close]);
  return (
    <form action={action} className="grid gap-5">
      <FormSection title="العميل">
        <Label>
          اسم الشركة
          <Input name="name" required />
          <FieldError>{e.name?.[0]}</FieldError>
        </Label>
        <div className="grid gap-3 sm:grid-cols-2">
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
            <FieldError>{e.email?.[0]}</FieldError>
          </Label>
          <Label>
            مجموعة العميل
            <Input name="client_group" />
          </Label>
        </div>
      </FormSection>
      <FormSection title="الوثائق">
        <div className="grid gap-3 sm:grid-cols-2">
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
        </div>
      </FormSection>
      <FormSection title="الخدمات">
        <ServiceChecks selected={[]} vic={false} />
      </FormSection>
      <Label>
        ملاحظات
        <Textarea name="notes" className="min-h-20" placeholder="لا تكتب كلمات مرور هنا." />
      </Label>
      {state.error && <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{state.error}</p>}
      <Button type="submit" size="lg" disabled={pending} className="rounded-xl">
        {pending ? 'جارٍ الحفظ…' : 'حفظ العميل'}
      </Button>
    </form>
  );
}

export function NewClientForm() {
  return (
    <Drawer label="عميل جديد" title="عميل جديد" description="عادةً يُنشأ العميل من «تحويل إلى عميل» في صفحة العميل المحتمل.">
      <Fields />
    </Drawer>
  );
}
