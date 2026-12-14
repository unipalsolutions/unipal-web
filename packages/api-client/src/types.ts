// Mirrors the API Resources in unipal-api (modules/*/Http/Resources). Keep both sides in step.

export type CompanySlug = 'group' | 'advisors' | 'tax' | 'solutions';
export type CompanyRole = 'owner' | 'admin' | 'manager' | 'member';
export type Ability = 'crm.view' | 'crm.manage' | 'projects.view' | 'projects.manage' | 'members.manage' | 'apps.publish';

/** Laravel resource collections wrap lists in `data`; paginated ones add `meta`. */
export interface Collection<T> {
  data: T[];
}

export interface Paginated<T> extends Collection<T> {
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Company {
  id: string;
  slug: CompanySlug;
  name: string;
  name_ar: string;
  domain: string;
  is_parent: boolean;
  role?: CompanyRole;
  abilities?: Ability[];
}

export interface Me {
  user: User;
  companies: Company[];
}

export interface TokenResponse {
  token: string;
  user: User;
}

export type LeadStage =
  | 'new'
  | 'contacted'
  | 'meeting_scheduled'
  | 'meeting_held'
  | 'proposal_sent'
  | 'negotiation'
  | 'verbal_commit'
  | 'won'
  | 'lost'
  | 'paused'
  | 'ghosted'
  | 'excluded';

export type LeadSource =
  | 'referral'
  | 'website'
  | 'linkedin'
  | 'cold_call'
  | 'event'
  | 'existing_client'
  | 'partner'
  | 'social_ads'
  | 'marketing_agency'
  | 'other';
export type ActivityType = 'call' | 'whatsapp' | 'email' | 'meeting' | 'proposal' | 'follow_up' | 'note';
export type ActivityOutcome = 'positive' | 'neutral' | 'negative' | 'no_response' | 'won' | 'lost';
export type LostReason = 'price' | 'no_response' | 'competitor' | 'not_a_fit' | 'timing' | 'cancelled' | 'not_recorded' | 'other';
export type AgeingStatus = 'active' | 'stale_14' | 'stale_30' | LeadStage;

export interface LeadActivity {
  id: string;
  type: ActivityType;
  outcome: ActivityOutcome | null;
  notes: string | null;
  next_step: string | null;
  duration_minutes: number | null;
  next_follow_up_on: string | null;
  occurred_at: string;
  user?: User | null;
  lead?: { id: string; reference: string; organization_name: string | null; contact_name: string; stage: LeadStage };
}

export interface Member extends User {
  role: CompanyRole;
}

export interface Lead {
  id: string;
  reference: string;
  legacy_ref: string | null;
  stage: LeadStage;
  source: LeadSource;
  source_detail: string | null;
  owner?: User | null;
  organization_name: string | null;
  is_vic: boolean;
  contact_name: string;
  preferred_language: 'ar' | 'en' | 'other' | null;
  email: string | null;
  phone: string | null;
  phone_alt: string | null;
  industry: string | null;
  services: string[];
  client_type: string | null;
  client_group: string | null;
  referral_partner: string | null;
  meetings_count: number;
  minutes_published: boolean;
  meeting_held_on: string | null;
  proposal_sent_on: string | null;
  proposal_value: string | null;
  probability: number;
  weighted_value: string | null;
  currency: 'AED';
  expected_close_on: string | null;
  last_contact_at: string | null;
  days_since_last_contact: number | null;
  next_action: string | null;
  next_follow_up_on: string | null;
  lost_reason: LostReason | null;
  message: string | null;
  notes: string | null;
  stage_changed_at: string;
  days_in_stage: number;
  won_at: string | null;
  data_quality: 'complete' | 'incomplete';
  ageing_status: AgeingStatus;
  client_id?: string | null;
  created_at: string;
  activities?: LeadActivity[];
}

export interface OwnerStats {
  user: User;
  leads: number;
  open_leads: number;
  won_leads: number;
  won_value: number;
  weighted_forecast: number;
  follow_ups_due: number;
  activities_last_7_days: number;
}

export interface Pipeline {
  currency: 'AED';
  stages: { stage: LeadStage; leads: number; value: number; weighted_value: number }[];
  total_leads: number;
  open_leads: number;
  won_leads: number;
  won_value: number;
  pipeline_value: number;
  weighted_forecast: number;
  follow_ups_due: number;
  stale_14: number;
  stale_30: number;
  unassigned: number;
  activities_last_7_days: number;
  by_owner: OwnerStats[];
}

export interface Client {
  id: string;
  reference: string;
  name: string;
  is_vic: boolean;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  owner?: User | null;
  lead_id: string | null;
  trade_licence_no: string | null;
  trade_licence_expires_on: string | null;
  passport_expires_on: string | null;
  emirates_id_expires_on: string | null;
  next_expiry: { document: 'trade_licence' | 'passport' | 'emirates_id'; date: string; days_left: number } | null;
  services: string[];
  engagement_started_on: string | null;
  access_method: string | null;
  risk_tier: 'low' | 'medium' | 'high' | null;
  client_group: string | null;
  notes: string | null;
  created_at: string;
}

export type AppPlatform = 'android' | 'windows' | 'macos';

export interface AppRelease {
  id: string;
  platform: AppPlatform;
  version: string;
  build_number: number;
  size: number;
  sha256: string;
  notes: string | null;
  published_at: string;
  download_url: string;
  download_expires_at: string;
}

export type TaskStatus = 'backlog' | 'todo' | 'doing' | 'review' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high';
export type ProjectStatus = 'active' | 'on_hold' | 'completed' | 'archived';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  owner?: User | null;
  starts_on: string | null;
  due_on: string | null;
  open_tasks?: number;
  created_at: string;
}

export interface Task {
  id: string;
  project?: { id: string; name: string };
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignee?: User | null;
  due_on: string | null;
  position: number;
  completed_at: string | null;
}
