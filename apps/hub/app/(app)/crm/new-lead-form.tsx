'use client';

import { useActionState } from 'react';
import type { Member } from '@unipal/api-client';
import { Button, FieldError, Input, Label, Textarea } from '@unipal/ui';
import { Drawer, FormSection } from '@/components/drawer';
import { selectClass } from '@/components/kit';
import { createLead, type FormState } from '@/lib/mutations';
import { serviceLabels, sourceLabels } from '@/lib/labels';

export function ServiceChecks({ selected = [], vic = false }: { selected?: string[]; vic?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(serviceLabels).map(([v, l]) => (
        <label key={v} className="cursor-pointer">
          <input type="checkbox" name="services" value={v} defaultChecked={selected.includes(v)} className="peer sr-only" />
          <span className="inline-flex rounded-full border border-border-strong px-3 py-1.5 text-sm transition peer-checked:border-accent peer-checked:bg-accent-subtle peer-checked:font-semibold peer-checked:text-accent-text peer-focus-visible:outline-2 peer-focus-visible:outline-focus-ring">
            {l}
          </span>
        </label>
      ))}
      <label className="cursor-pointer">
        <input type="checkbox" name="is_vic" defaultChecked={vic} className="peer sr-only" />
        <span className="inline-flex rounded-full border border-border-strong px-3 py-1.5 text-sm transition peer-checked:border-warning peer-checked:bg-warning/12 peer-checked:font-semibold peer-checked:text-warning peer-focus-visible:outline-2 peer-focus-visible:outline-focus-ring">
          ★ عميل مهم (VIC)
        </span>
      </label>
    </div>
  );
}

export function NewLeadForm({ members }: { members: Member[] }) {
  const [state, action, pending] = useActionState(createLead, {} as FormState);
  const e = state.errors ?? {};
  return (
    <Drawer label="عميل محتمل جديد" title="عميل محتمل جديد" description="يكفي الاسم والهاتف للبداية، والباقي لاحقاً.">
      <form action={action} className="grid gap-5">
        <FormSection title="بيانات التواصل">
          <div className="grid gap-3 sm:grid-cols-2">
            <Label>
              اسم الشخص *
              <Input name="contact_name" required autoFocus />
              <FieldError>{e.contact_name?.[0]}</FieldError>
            </Label>
            <Label>
              الشركة
              <Input name="organization_name" />
            </Label>
            <Label>
              الهاتف
              <Input name="phone" type="tel" dir="ltr" placeholder="+971" />
            </Label>
            <Label>
              البريد
              <Input name="email" type="email" dir="ltr" />
              <FieldError>{e.email?.[0]}</FieldError>
            </Label>
          </div>
        </FormSection>
        <FormSection title="المصدر والمسؤول">
          <div className="grid gap-3 sm:grid-cols-2">
            <Label>
              المصدر
              <select name="source" className={selectClass} defaultValue="website">
                {Object.entries(sourceLabels).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Label>
            <Label>
              الحملة أو الوكالة
              <Input name="source_detail" placeholder="مثلاً Motaz Leads" />
            </Label>
            <Label>
              الموظف المسؤول
              <select name="owner_id" className={selectClass} defaultValue="">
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
        </FormSection>
        <FormSection title="الخدمات المطلوبة">
          <ServiceChecks />
        </FormSection>
        <FormSection title="المتابعة">
          <div className="grid gap-3 sm:grid-cols-2">
            <Label>
              الخطوة التالية
              <Input name="next_action" placeholder="مثلاً: إرسال العرض" />
            </Label>
            <Label>
              موعد المتابعة
              <Input name="next_follow_up_on" type="date" />
            </Label>
          </div>
          <Label>
            ملاحظات
            <Textarea name="notes" className="min-h-24" />
          </Label>
        </FormSection>
        {state.error && <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{state.error}</p>}
        <Button type="submit" size="lg" disabled={pending} className="rounded-xl">
          {pending ? 'جارٍ الحفظ…' : 'حفظ العميل المحتمل'}
        </Button>
      </form>
    </Drawer>
  );
}
