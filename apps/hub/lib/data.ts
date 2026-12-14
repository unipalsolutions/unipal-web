import 'server-only';
import type { AppPlatform, AppRelease, Client, Lead, LeadActivity, LeadStage, Member, Paginated, Pipeline } from '@unipal/api-client';
import { ApiError } from '@unipal/api-client';
import { demoLeads } from './demo';
import { apiConfigured, currentBrandId, fromApi } from './session';

// One place that reads hub data: from the API when it is configured, otherwise from a small demo set.

export type Page<T> = { rows: T[]; page: number; lastPage: number; total: number };

const companyPath = async (path: string) => `/companies/${await currentBrandId()}${path}`;
const query = (params: Record<string, string | undefined>) =>
  new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => !!e[1])).toString();
const page = <T>(result: Paginated<T>): Page<T> => ({
  rows: result.data,
  page: result.meta.current_page,
  lastPage: result.meta.last_page,
  total: result.meta.total,
});
const demoPage = <T>(rows: T[]): Page<T> => ({ rows, page: 1, lastPage: 1, total: rows.length });

export const isLive = apiConfigured;

export interface LeadFilters {
  stage?: LeadStage;
  owner_id?: string;
  search?: string;
  follow_up_due?: '1';
  sort?: 'latest' | 'follow_up';
  page?: string;
}

export async function getLeads(filters: LeadFilters = {}): Promise<Page<Lead>> {
  if (!isLive()) {
    return demoPage(
      demoLeads.filter(
        (l) =>
          (!filters.stage || l.stage === filters.stage) &&
          (!filters.owner_id || l.owner?.id === filters.owner_id) &&
          (!filters.follow_up_due || (!!l.next_follow_up_on && l.next_follow_up_on <= new Date().toISOString().slice(0, 10))) &&
          (!filters.search || `${l.contact_name} ${l.organization_name} ${l.phone}`.toLowerCase().includes(filters.search.toLowerCase())),
      ),
    );
  }
  const path = await companyPath(`/leads?${query({ ...filters })}`);
  return page(await fromApi((api) => api.get<Paginated<Lead>>(path)));
}

export async function getLead(id: string): Promise<Lead | null> {
  if (!isLive()) return demoLeads.find((l) => l.id === id) ?? null;
  const path = await companyPath(`/leads/${encodeURIComponent(id)}`);
  try {
    return (await fromApi((api) => api.get<{ data: Lead }>(path))).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getPipeline(): Promise<Pipeline> {
  if (!isLive()) {
    const stages = (Object.keys({ new: 1, contacted: 1, meeting_scheduled: 1, meeting_held: 1, proposal_sent: 1, negotiation: 1, verbal_commit: 1, won: 1, lost: 1, paused: 1, ghosted: 1, excluded: 1 }) as LeadStage[]).map((stage) => {
      const rows = demoLeads.filter((l) => l.stage === stage);
      return { stage, leads: rows.length, value: rows.reduce((s, l) => s + Number(l.proposal_value ?? 0), 0), weighted_value: rows.reduce((s, l) => s + Number(l.weighted_value ?? 0), 0) };
    });
    const open = demoLeads.filter((l) => !['won', 'lost', 'paused', 'ghosted', 'excluded'].includes(l.stage));
    return {
      currency: 'AED',
      stages,
      total_leads: demoLeads.length,
      open_leads: open.length,
      won_leads: 0,
      won_value: 0,
      pipeline_value: open.reduce((s, l) => s + Number(l.proposal_value ?? 0), 0),
      weighted_forecast: open.reduce((s, l) => s + Number(l.weighted_value ?? 0), 0),
      follow_ups_due: 1,
      stale_14: 0,
      stale_30: 0,
      unassigned: 0,
      activities_last_7_days: 0,
      by_owner: [],
    };
  }
  const path = await companyPath('/pipeline');
  return fromApi((api) => api.get<Pipeline>(path));
}

export async function getActivities(filters: { user_id?: string; type?: string; from?: string; to?: string; page?: string } = {}): Promise<Page<LeadActivity>> {
  if (!isLive()) return demoPage([]);
  const path = await companyPath(`/activities?${query(filters)}`);
  return page(await fromApi((api) => api.get<Paginated<LeadActivity>>(path)));
}

export async function getClients(filters: { search?: string; expiring_within_days?: string; page?: string } = {}): Promise<Page<Client>> {
  if (!isLive()) return demoPage([]);
  const path = await companyPath(`/clients?${query(filters)}`);
  return page(await fromApi((api) => api.get<Paginated<Client>>(path)));
}

export async function getMembers(): Promise<Member[]> {
  if (!isLive()) return ['Toqa', 'Diana', 'Sanad'].map((name) => ({ id: name, name, email: '', role: 'member' as const }));
  const path = await companyPath('/members');
  return (await fromApi((api) => api.get<{ data: Member[] }>(path))).data;
}

/** The newest published build, with a signed download link valid for 30 minutes. Null until one is published. */
export async function getLatestRelease(platform: AppPlatform = 'android'): Promise<AppRelease | null> {
  if (!isLive()) return null;
  try {
    return (await fromApi((api) => api.get<{ data: AppRelease }>(`/apps/${platform}/latest`, { cache: 'no-store' }))).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
