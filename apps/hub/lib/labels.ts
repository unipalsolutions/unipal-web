import type { ActivityOutcome, ActivityType, AgeingStatus, LeadSource, LeadStage, LostReason } from '@unipal/api-client';

// Arabic labels for the API's enum values, in the order the UI lists them. They follow the BD sheet.

export const stageLabels: Record<LeadStage, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  meeting_scheduled: 'اجتماع مجدول',
  meeting_held: 'تم الاجتماع',
  proposal_sent: 'عرض مُرسل',
  negotiation: 'تفاوض',
  verbal_commit: 'موافقة مبدئية',
  won: 'تم الكسب',
  lost: 'خسارة',
  paused: 'متوقف',
  ghosted: 'لا يرد',
  excluded: 'مستبعد',
};

export const stageTone = (stage: LeadStage) =>
  stage === 'won' ? 'success' : stage === 'lost' || stage === 'excluded' ? 'danger' : stage === 'paused' || stage === 'ghosted' ? 'neutral' : 'accent';

export const sourceLabels: Record<LeadSource, string> = {
  website: 'الموقع',
  marketing_agency: 'وكالة تسويق',
  social_ads: 'إعلانات سوشيال',
  referral: 'إحالة',
  linkedin: 'LinkedIn',
  cold_call: 'اتصال مباشر',
  event: 'فعالية',
  existing_client: 'عميل حالي',
  partner: 'شريك',
  other: 'أخرى',
};

export const activityLabels: Record<ActivityType, string> = {
  whatsapp: 'واتساب',
  call: 'مكالمة',
  email: 'بريد',
  meeting: 'اجتماع',
  proposal: 'عرض سعر',
  follow_up: 'متابعة',
  note: 'ملاحظة',
};

export const outcomeLabels: Record<ActivityOutcome, string> = {
  positive: 'إيجابي',
  neutral: 'محايد',
  negative: 'سلبي',
  no_response: 'لا رد',
  won: 'كسب',
  lost: 'خسارة',
};

export const lostReasonLabels: Record<LostReason, string> = {
  no_response: 'لا رد',
  price: 'السعر',
  competitor: 'منافس',
  not_a_fit: 'غير مناسب',
  timing: 'التوقيت',
  cancelled: 'أُلغي',
  not_recorded: 'غير مسجّل',
  other: 'أخرى',
};

export const serviceLabels: Record<string, string> = {
  vat: 'VAT',
  corporate_tax: 'ضريبة الشركات',
  e_invoicing: 'الفوترة الإلكترونية',
  accounting: 'المحاسبة',
  internal_audit: 'التدقيق الداخلي',
};

export const ageingLabels: Partial<Record<AgeingStatus, string>> = {
  active: 'نشط',
  stale_14: 'بلا تواصل +14 يوم',
  stale_30: 'بلا تواصل +30 يوم',
};

export const documentLabels = { trade_licence: 'الرخصة التجارية', passport: 'الجواز', emirates_id: 'الهوية' } as const;

export const languageLabels = { ar: 'عربي', en: 'إنجليزي', other: 'أخرى' } as const;

export const formatDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat('ar-AE', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : '—';

export const formatAed = (value: number | string | null | undefined) =>
  value === null || value === undefined ? '—' : `AED ${Number(value).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export const formatNumber = (value: number) => value.toLocaleString('en-US');

export const today = () => new Date().toISOString().slice(0, 10);
