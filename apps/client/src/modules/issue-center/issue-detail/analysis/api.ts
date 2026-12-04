// apps/client/src/modules/issue-center/issue-detail/analysis/api.ts
import type {
  ApiResponse,
  IssueAnalysisDetail,
  IssueAnalysisProviderInfo,
  IssueAnalysisRecord,
  IssueCause,
  IssueLandingPageCheck,
  IssueProductsResult,
  RateIssueAnalysisRequest,
  RunIssueAnalysisRequest,
  SaveIssueCauseRequest,
} from '@argos/types';
import env from '@/config/env';

/** Issue Center's mount of the issue-analysis router, gated on its module. */
export const ISSUE_ANALYSIS_BASE = '/api/issue-center/issue-analysis';

async function request<T>(base: string, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${env.API_URL}${base}${path}`, {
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

/**
 * The page's whole network surface, bound to one mounted base.
 *
 * Every call — including the ones child components and modals make — goes
 * through the instance built here (see ApiContext).
 */
export function createIssueAnalysisApi(base: string) {
  return {
    listProviders: () => request<IssueAnalysisProviderInfo[]>(base, '/providers'),

    getIssue: (fingerprint: string) =>
      request<IssueAnalysisDetail>(base, `/issues/${fingerprint}`),

    getProducts: (fingerprint: string) =>
      request<IssueProductsResult>(base, `/issues/${fingerprint}/products`),

    checkLandingPage: (fingerprint: string, productId: string) =>
      request<IssueLandingPageCheck>(base, `/issues/${fingerprint}/landing-check`, {
        method: 'POST',
        body: JSON.stringify({ productId }),
      }),

    saveCause: (fingerprint: string, body: SaveIssueCauseRequest) =>
      request<IssueCause>(base, `/issues/${fingerprint}/cause`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),

    runAnalysis: (fingerprint: string, body: RunIssueAnalysisRequest) =>
      request<IssueAnalysisRecord>(base, `/issues/${fingerprint}/analyses`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),

    rateAnalysis: (analysisId: number, body: RateIssueAnalysisRequest) =>
      request<IssueAnalysisRecord>(base, `/analyses/${analysisId}/rating`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
  };
}

export type IssueAnalysisApi = ReturnType<typeof createIssueAnalysisApi>;
