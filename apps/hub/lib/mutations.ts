'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError, type ApiClient, type Client, type Lead } from '@unipal/api-client';
import { apiConfigured, currentBrandId, fromApi, hubApi } from './session';

// Writes go to the API only. In demo mode (no UNIPAL_API_URL) they explain that instead of pretending to save.

export interface FormState {
  error?: string;
  errors?: Record<string, string[]>;
  ok?: boolean;
}

const DEMO: FormState = { error: 'وضع التجربة: الحفظ يعمل بعد ربط الخادم.' };

async function write(call: (api: ApiClient, base: string) => Promise<unknown>, ...revalidate: string[]): Promise<FormState> {
  if (!apiConfigured()) return DEMO;
  const base = `/companies/${await currentBrandId()}`;
  try {
    await fromApi((api) => call(api, base));
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) return { error: 'تحقق من الحقول.', errors: error.errors };
    if (error instanceof ApiError && error.status === 403) return { error: 'ليست لديك صلاحية لهذا الإجراء.' };
    // redirect() from fromApi throws a special error that must keep propagating.
    if (!(error instanceof ApiError)) throw error;
    return { error: 'تعذّر الحفظ. حاول مرة أخرى.' };
  }
  revalidate.forEach((path) => revalidatePath(path));
  return { ok: true };
}

const field = (form: FormData, name: string) => {
  const value = String(form.get(name) ?? '').trim();
  return value === '' ? undefined : value;
};
const nullable = (form: FormData, name: string) => (form.has(name) ? (field(form, name) ?? null) : undefined);
const checked = (form: FormData, name: string) => form.get(name) === 'on';
const services = (form: FormData) => form.getAll('services').map(String);

export async function createLead(_prev: FormState, form: FormData): Promise<FormState> {
  if (!apiConfigured()) return DEMO;
  let created: Lead | undefined;
  const state = await write(async (api, base) => {
    created = (
      await api.post<{ data: Lead }>(`${base}/leads`, {
        contact_name: field(form, 'contact_name'),
        organization_name: field(form, 'organization_name'),
        phone: field(form, 'phone'),
        email: field(form, 'email'),
        source: field(form, 'source'),
        source_detail: field(form, 'source_detail'),
        owner_id: field(form, 'owner_id'),
        industry: field(form, 'industry'),
        services: services(form),
        is_vic: checked(form, 'is_vic'),
        next_action: field(form, 'next_action'),
        next_follow_up_on: field(form, 'next_follow_up_on'),
        notes: field(form, 'notes'),
      })
    ).data;
  }, '/crm', '/');
  if (created) redirect(`/crm/${created.id}`);
  return state;
}

export async function updateLead(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  return write(
    (api, base) =>
      api.patch(`${base}/leads/${encodeURIComponent(id)}`, {
        stage: field(form, 'stage'),
        lost_reason: nullable(form, 'lost_reason'),
        owner_id: nullable(form, 'owner_id'),
        organization_name: nullable(form, 'organization_name'),
        contact_name: field(form, 'contact_name'),
        phone: nullable(form, 'phone'),
        email: nullable(form, 'email'),
        industry: nullable(form, 'industry'),
        services: services(form),
        is_vic: checked(form, 'is_vic'),
        proposal_value: nullable(form, 'proposal_value'),
        proposal_sent_on: nullable(form, 'proposal_sent_on'),
        expected_close_on: nullable(form, 'expected_close_on'),
        next_action: nullable(form, 'next_action'),
        next_follow_up_on: nullable(form, 'next_follow_up_on'),
        notes: nullable(form, 'notes'),
      }),
    `/crm/${id}`,
    '/crm',
    '/',
  );
}

export async function addActivity(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  return write(
    (api, base) =>
      api.post(`${base}/leads/${encodeURIComponent(id)}/activities`, {
        type: field(form, 'type'),
        outcome: field(form, 'outcome'),
        next_step: field(form, 'next_step'),
        notes: field(form, 'notes'),
        next_follow_up_on: field(form, 'next_follow_up_on'),
        occurred_at: field(form, 'occurred_at'),
      }),
    `/crm/${id}`,
    '/activities',
    '/',
  );
}

export async function convertLead(id: string): Promise<FormState> {
  if (!apiConfigured()) return DEMO;
  let client: Client | undefined;
  const state = await write(async (api, base) => {
    client = (await api.post<{ data: Client }>(`${base}/leads/${encodeURIComponent(id)}/convert`)).data;
  }, `/crm/${id}`, '/clients', '/');
  if (client) redirect(`/clients?search=${encodeURIComponent(client.name)}`);
  return state;
}

export async function createClient(_prev: FormState, form: FormData): Promise<FormState> {
  return write(
    (api, base) =>
      api.post(`${base}/clients`, {
        name: field(form, 'name'),
        contact_name: field(form, 'contact_name'),
        phone: field(form, 'phone'),
        email: field(form, 'email'),
        trade_licence_no: field(form, 'trade_licence_no'),
        trade_licence_expires_on: field(form, 'trade_licence_expires_on'),
        passport_expires_on: field(form, 'passport_expires_on'),
        emirates_id_expires_on: field(form, 'emirates_id_expires_on'),
        services: services(form),
        client_group: field(form, 'client_group'),
        is_vic: checked(form, 'is_vic'),
        notes: field(form, 'notes'),
      }),
    '/clients',
  );
}

/** Uploads a new APK. The API checks the user may publish (group owners and admins). */
export async function publishRelease(_prev: FormState, form: FormData): Promise<FormState> {
  if (!apiConfigured()) return DEMO;
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: 'اختر ملف APK.' };
  const body = new FormData();
  body.set('file', file, file.name);
  body.set('version', field(form, 'version') ?? '');
  body.set('build_number', field(form, 'build_number') ?? '');
  if (field(form, 'notes')) body.set('notes', field(form, 'notes')!);

  const api = await hubApi();
  try {
    await api!.post('/apps/android/releases', body);
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) return { error: 'تحقق من الحقول.', errors: error.errors };
    if (error instanceof ApiError && error.status === 403) return { error: 'رفع الإصدارات لمالكي المجموعة ومديريها فقط.' };
    if (error instanceof ApiError && error.status === 401) redirect('/logout');
    if (!(error instanceof ApiError)) throw error;
    return { error: 'تعذّر رفع الملف. حاول مرة أخرى.' };
  }
  revalidatePath('/apps');
  return { ok: true };
}
