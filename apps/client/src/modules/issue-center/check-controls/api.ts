// apps/client/src/modules/issue-center/check-controls/api.ts
//
// The checks platform's controls, mounted for Issue Center admins only
// (server: checkModulePermission('issue-center', 'admin')).
import type {
  ApiResponse,
  CheckDetail,
  CheckMuteDuration,
  CheckRunDetail,
  CheckRunSummary,
  CheckSummary,
  CheckTestRunDetail,
  CheckTestRunRequest,
  UpdateCheckClientRequest,
  UpdateCheckRequest,
} from '@argos/types';
import env from '@/config/env';

const BASE = `${env.API_URL}/api/issue-center/manage`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
    ...init,
  });
  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;
  if (!res.ok || !body?.success) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }
  return body.data as T;
}

const check = (checkId: string) => `/checks/${encodeURIComponent(checkId)}`;

export const checkControlsApi = {
  getCheck: (checkId: string) => request<CheckDetail>(check(checkId)),

  updateCheck: (checkId: string, body: UpdateCheckRequest) =>
    request<CheckSummary>(check(checkId), { method: 'PUT', body: JSON.stringify(body) }),

  runNow: (checkId: string) => request<{ runId: number }>(`${check(checkId)}/run`, { method: 'POST' }),

  updateClient: (checkId: string, websiteId: number, body: UpdateCheckClientRequest) =>
    request<null>(`${check(checkId)}/clients/${websiteId}`, { method: 'PUT', body: JSON.stringify(body) }),

  muteClient: (checkId: string, websiteId: number, duration: CheckMuteDuration) =>
    request<{ mutedUntil: string }>(`${check(checkId)}/clients/${websiteId}/mute`, {
      method: 'POST',
      body: JSON.stringify({ duration }),
    }),

  unmuteClient: (checkId: string, websiteId: number) =>
    request<null>(`${check(checkId)}/clients/${websiteId}/mute`, { method: 'DELETE' }),

  getRun: (runId: number) => request<CheckRunDetail>(`/runs/${runId}`),

  /** Evaluate only: results stay on the run, nothing is written to issues or posted. */
  runTest: (checkId: string, body: CheckTestRunRequest) =>
    request<{ runId: number }>(`${check(checkId)}/test`, { method: 'POST', body: JSON.stringify(body) }),

  listTestRuns: (checkId: string) => request<CheckRunSummary[]>(`${check(checkId)}/test-runs`),

  getTestRun: (runId: number) => request<CheckTestRunDetail>(`/test-runs/${runId}`),
};
