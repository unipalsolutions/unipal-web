'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import type { Lead, Member } from '@unipal/api-client';
import { Button, Card, CardTitle, FieldError, Input, Label, Textarea } from '@unipal/ui';
import { addActivity, convertLead, updateLead, type FormState } from '@/lib/mutations';
import { activityLabels, lostReasonLabels, outcomeLabels, serviceLabels, stageLabels } from '@/lib/labels';

const select = 'h-11 w-full rounded-md border border-border-strong bg-background px-3 text-[15px]';

const Status = ({ state }: { state: FormState }) =>
  state.error ? <p className="text-sm text-danger">{state.error}</p> : state.ok ? <p className="text-sm text-success">تم الحفظ.</p> : null;

export function LeadForm({ lead, members }: { lead: Lead; members: Member[] }) {
  const [state, action, pending] = useActionState(updateLead.bind(null, lead.id), {} as FormState);
  const [stage, setStage] = useState(lead.stage);
  const e = state.errors ?? {};
  return (
    <Card>
      <CardTitle>تعديل</CardTitle>
      <form action={action} className="mt-4 grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Label>
            المرحلة
            <select name="stage" className={select} value={stage} onChange={(ev) => setStage(ev.target.value as Lead['stage'])}>
              {Object.entries(stageLabels).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Label>
          {stage === 'lost' || stage === 'paused' || stage === 'ghosted' ? (
            <Label>
              السبب
              <select name="lost_reason" className={select} defaultValue={lead.lost_reason ?? ''} required={stage !== 'ghosted'}>
                <option value="">اختر</option>
                {Object.entries(lostReasonLabels).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <FieldError>{e.lost_reason?.[0]}</FieldError>
            </Label>
          ) : (
            <Label>
              الموظف المسؤول
              <select name="owner_id" className={select} defaultValue={lead.owner?.id ?? ''}>
                <option value="">بلا مسؤول</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Label>
          )}
          <Label>
            الشركة
            <Input name="organization_name" defaultValue={lead.organization_name ?? ''} />
          </Label>
          <Label>
            اسم الشخص
            <Input name="contact_name" defaultValue={lead.contact_name} required />
          </Label>
          <Label>
            الهاتف
            <Input name="phone" type="tel" dir="ltr" defaultValue={lead.phone ?? ''} />
          </Label>
          <Label>
            البريد
            <Input name="email" type="email" dir="ltr" defaultValue={lead.email ?? ''} />
            <FieldError>{e.email?.[0]}</FieldError>
          </Label>
          <Label>
            القطاع
            <Input name="industry" defaultValue={lead.industry ?? ''} />
          </Label>
          <Label>
            قيمة العرض (AED)
            <Input name="proposal_value" type="number" min="0" dir="ltr" defaultValue={lead.proposal_value ?? ''} />
          </Label>
          <Label>
            تاريخ إرسال العرض
            <Input name="proposal_sent_on" type="date" defaultValue={lead.proposal_sent_on ?? ''} />
          </Label>
          <Label>
            الإغلاق المتوقع
            <Input name="expected_close_on" type="date" defaultValue={lead.expected_close_on ?? ''} />
          </Label>
          <Label>
            الخطوة التالية
            <Input name="next_action" defaultValue={lead.next_action ?? ''} />
          </Label>
          <Label>
            موعد المتابعة
            <Input name="next_follow_up_on" type="date" defaultValue={lead.next_follow_up_on ?? ''} />
          </Label>
        </div>
        <fieldset className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <legend className="mb-1.5 font-medium">الخدمات</legend>
          {Object.entries(serviceLabels).map(([v, l]) => (
            <label key={v} className="flex items-center gap-1.5">
              <input type="checkbox" name="services" value={v} defaultChecked={lead.services.includes(v)} className="size-4" /> {l}
            </label>
          ))}
          <label className="flex items-center gap-1.5">
            <input type="checkbox" name="is_vic" defaultChecked={lead.is_vic} className="size-4" /> عميل مهم (VIC)
          </label>
        </fieldset>
        <Label>
          ملاحظات
          <Textarea name="notes" className="min-h-20" defaultValue={lead.notes ?? ''} />
        </Label>
        <Status state={state} />
        <Button type="submit" variant="primary" disabled={pending}>
          حفظ
        </Button>
      </form>
    </Card>
  );
}

export function ActivityForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(addActivity.bind(null, leadId), {} as FormState);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="mt-4 grid gap-3 rounded-md bg-surface p-4">
      <div className="grid grid-cols-3 gap-3">
        <Label>
          النوع
          <select name="type" className={select} defaultValue="whatsapp">
            {Object.entries(activityLabels).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Label>
        <Label>
          النتيجة
          <select name="outcome" className={select} defaultValue="">
            <option value="">—</option>
            {Object.entries(outcomeLabels).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Label>
        <Label>
          موعد المتابعة
          <Input name="next_follow_up_on" type="date" />
        </Label>
      </div>
      <Label>
        الخطوة التالية
        <Input name="next_step" placeholder="مثلاً: الاتصال يوم الأحد" />
      </Label>
      <Label>
        ملاحظات
        <Textarea name="notes" className="min-h-20" />
      </Label>
      <Status state={state} />
      <Button type="submit" disabled={pending}>
        تسجيل التواصل
      </Button>
    </form>
  );
}

export function ConvertButton({ leadId, won }: { leadId: string; won: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <span className="grid gap-1">
      <Button
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={() => {
          if (!won && !confirm('تحويله إلى عميل يجعل المرحلة "تم الكسب". متابعة؟')) return;
          start(async () => setError((await convertLead(leadId))?.error));
        }}
      >
        {won ? 'ملف العميل' : 'تحويل إلى عميل'}
      </Button>
      {error && <span className="text-xs text-danger">{error}</span>}
    </span>
  );
}
