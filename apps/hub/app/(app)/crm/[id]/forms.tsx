'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import type { Lead, Member } from '@unipal/api-client';
import { Button, FieldError, Input, Label, Textarea, cn } from '@unipal/ui';
import { Drawer, FormSection, useCloseDrawer } from '@/components/drawer';
import { Icon } from '@/components/icons';
import { activityIcon, selectClass } from '@/components/kit';
import { addActivity, convertLead, updateLead, type FormState } from '@/lib/mutations';
import { activityLabels, lostReasonLabels, outcomeLabels, stageLabels } from '@/lib/labels';
import { ServiceChecks } from '../new-lead-form';

function LeadFields({ lead, members }: { lead: Lead; members: Member[] }) {
  const [state, action, pending] = useActionState(updateLead.bind(null, lead.id), {} as FormState);
  const [stage, setStage] = useState(lead.stage);
  const close = useCloseDrawer();
  const e = state.errors ?? {};
  useEffect(() => {
    if (state.ok) close();
  }, [state, close]);
  return (
    <form action={action} className="grid gap-5">
      <FormSection title="المرحلة والمسؤول">
        <div className="grid gap-3 sm:grid-cols-2">
          <Label>
            المرحلة
            <select name="stage" className={selectClass} value={stage} onChange={(ev) => setStage(ev.target.value as Lead['stage'])}>
              {Object.entries(stageLabels).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Label>
          <Label>
            الموظف المسؤول
            <select name="owner_id" className={selectClass} defaultValue={lead.owner?.id ?? ''}>
              <option value="">بلا مسؤول</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </Label>
          {(stage === 'lost' || stage === 'paused' || stage === 'ghosted') && (
            <Label className="sm:col-span-2">
              السبب
              <select name="lost_reason" className={selectClass} defaultValue={lead.lost_reason ?? ''} required={stage !== 'ghosted'}>
                <option value="">اختر</option>
                {Object.entries(lostReasonLabels).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <FieldError>{e.lost_reason?.[0]}</FieldError>
            </Label>
          )}
        </div>
      </FormSection>
      <FormSection title="بيانات التواصل">
        <div className="grid gap-3 sm:grid-cols-2">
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
          <Label className="sm:col-span-2">
            القطاع
            <Input name="industry" defaultValue={lead.industry ?? ''} />
          </Label>
        </div>
      </FormSection>
      <FormSection title="الخدمات">
        <ServiceChecks selected={lead.services} vic={lead.is_vic} />
      </FormSection>
      <FormSection title="الصفقة والمتابعة">
        <div className="grid gap-3 sm:grid-cols-2">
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
            موعد المتابعة
            <Input name="next_follow_up_on" type="date" defaultValue={lead.next_follow_up_on ?? ''} />
          </Label>
          <Label className="sm:col-span-2">
            الخطوة التالية
            <Input name="next_action" defaultValue={lead.next_action ?? ''} />
          </Label>
        </div>
        <Label>
          ملاحظات
          <Textarea name="notes" className="min-h-24" defaultValue={lead.notes ?? ''} />
        </Label>
      </FormSection>
      {state.error && <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{state.error}</p>}
      <Button type="submit" size="lg" disabled={pending} className="rounded-xl">
        {pending ? 'جارٍ الحفظ…' : 'حفظ التعديلات'}
      </Button>
    </form>
  );
}

export function EditLead({ lead, members }: { lead: Lead; members: Member[] }) {
  return (
    <Drawer label="تعديل" icon="edit" variant="outline" title="تعديل العميل المحتمل" description={lead.reference}>
      <LeadFields lead={lead} members={members} />
    </Drawer>
  );
}

const chip = 'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-strong px-3 py-1.5 text-sm transition peer-checked:border-accent peer-checked:bg-accent peer-checked:font-semibold peer-checked:text-accent-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-focus-ring';

export function ActivityForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(addActivity.bind(null, leadId), {} as FormState);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="نوع التواصل">
        {(Object.keys(activityLabels) as (keyof typeof activityLabels)[]).map((v) => (
          <label key={v}>
            <input type="radio" name="type" value={v} defaultChecked={v === 'whatsapp'} className="peer sr-only" />
            <span className={chip}>
              <Icon name={activityIcon[v]} className="size-4" />
              {activityLabels[v]}
            </span>
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="النتيجة">
        <span className="text-sm text-foreground-muted">النتيجة:</span>
        {Object.entries(outcomeLabels).map(([v, l]) => (
          <label key={v}>
            <input type="radio" name="outcome" value={v} className="peer sr-only" />
            <span className={cn(chip, 'px-2.5 py-1 text-xs')}>{l}</span>
          </label>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
        <Input name="next_step" placeholder="الخطوة التالية، مثلاً: الاتصال يوم الأحد" aria-label="الخطوة التالية" />
        <Input name="next_follow_up_on" type="date" aria-label="موعد المتابعة" title="موعد المتابعة" />
      </div>
      <Textarea name="notes" className="min-h-20" placeholder="ملاحظات (اختياري)" aria-label="ملاحظات" />
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm" aria-live="polite">
          {state.error ? <span className="text-danger">{state.error}</span> : state.ok ? <span className="text-success">✓ تم التسجيل</span> : null}
        </p>
        <Button type="submit" disabled={pending} className="rounded-xl">
          <Icon name="send" className="size-4" />
          {pending ? 'جارٍ التسجيل…' : 'تسجيل التواصل'}
        </Button>
      </div>
    </form>
  );
}

export function ConvertButton({ leadId, won }: { leadId: string; won: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <span className="grid gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!won && !confirm('تحويله إلى عميل يجعل المرحلة "تم الكسب". متابعة؟')) return;
          start(async () => setError((await convertLead(leadId))?.error));
        }}
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink-950 px-4 text-[15px] font-semibold text-white hover:bg-ink-800 disabled:opacity-50"
      >
        <Icon name="trophy" className="size-4" />
        {won ? 'ملف العميل' : 'تحويل إلى عميل'}
      </button>
      {error && <span className="text-xs text-danger">{error}</span>}
    </span>
  );
}
