import type { Lead } from '@unipal/api-client';

// Sample leads in the API's shape, used only when UNIPAL_API_URL is not set (local development).
// lib/data.ts picks between this and the API; screens never import this file directly.

const user = (name: string) => ({ id: name, name, email: `${name.toLowerCase()}@unipal.group` });

const lead = (n: number, contact: string, org: string | null, stage: Lead['stage'], probability: number, value: number | null, source: Lead['source'], owner: string, follow: string | null): Lead => ({
  id: `l${n}`,
  reference: `LED-26-${String(n).padStart(4, '0')}`,
  legacy_ref: `LED-26-${String(n).padStart(4, '0')}`,
  stage,
  source,
  source_detail: source === 'marketing_agency' ? 'Motaz Leads' : null,
  owner: user(owner),
  organization_name: org,
  is_vic: false,
  contact_name: contact,
  preferred_language: 'ar',
  email: null,
  phone: '+971500000000',
  phone_alt: null,
  industry: 'Digital Printing',
  services: ['vat'],
  client_type: 'new',
  client_group: null,
  referral_partner: null,
  meetings_count: 0,
  minutes_published: false,
  meeting_held_on: null,
  proposal_sent_on: null,
  proposal_value: value === null ? null : value.toFixed(2),
  probability,
  weighted_value: value === null ? null : ((value * probability) / 100).toFixed(2),
  currency: 'AED',
  expected_close_on: null,
  last_contact_at: '2026-12-10T09:00:00Z',
  days_since_last_contact: 3,
  next_action: 'متابعة على واتساب',
  next_follow_up_on: follow,
  lost_reason: null,
  message: null,
  notes: null,
  stage_changed_at: '2026-12-01T09:00:00Z',
  days_in_stage: 12,
  won_at: null,
  data_quality: org ? 'complete' : 'incomplete',
  ageing_status: 'active',
  created_at: '2026-11-20T09:00:00Z',
});

export const demoLeads: Lead[] = [
  lead(1, 'عمر حسن', 'الإمارات للتجارة', 'negotiation', 65, 18000, 'website', 'Toqa', '2026-12-14'),
  lead(2, 'سارة علي', null, 'new', 10, null, 'marketing_agency', 'Diana', '2026-12-12'),
  lead(3, 'Bashar', 'Gulf Printing', 'contacted', 20, null, 'social_ads', 'Sanad', '2026-12-18'),
  lead(4, 'Riad Elhamaky', 'Lab Supplies LLC', 'ghosted', 0, null, 'website', 'Toqa', null),
];
