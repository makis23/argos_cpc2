// apps/server/src/modules/checks/checks/high-spend-risk-nonbrand/profile.ts
//
// How the issue detail and its AI analysis treat this check's issues (docs/CHECK_PORTING.md).
// No shared sources: the cause is the campaign's own budget against its own peak day, and the
// payload carries both plus the account context the floor is derived from.

import type { IssueAnalysisCheckProfile } from '@argos/types';

export const highSpendRiskNonbrandProfile: IssueAnalysisCheckProfile = {
  payloadNotes: [
    'One issue per ENABLED non-brand Google Ads campaign whose daily budget is more than 3 times its biggest single day of spend in the last 30 days, while it is running over its cost-of-sale target. The risk is headroom: the budget would let it spend far more than it ever has, on traffic that is already not paying for itself.',
    'This check measures against the PEAK day (payload.peakDailySpend on payload.peakDate), not the average. High Budget To Spend Ratio Check uses the average, so the two overlap: measured 9 October 2026, every campaign this check raises is also raised there. Whether both should exist is open with Andrew.',
    "payload.accountAverageDailySpend is computed across the account's NON-BRAND non-PMax campaigns only, and payload.accountShareFloor is 10% of it. Including brand campaigns inflates the floor and silences the check: on Weaver the account average is $854.59 non-brand against $2,997.28 with brand, a floor of $85.46 against $299.73, and the one real finding at $91.08 disappears. The floor exists so a campaign is only raised when it is material to the account.",
    "payload.currentCos / targetCos are fractions (0.05 = 5%). targetCos comes from reporting_targets for the campaign's reporting_ tier (payload.tierName), on lag-adjusted revenue. A campaign at or under target is never raised.",
    'payload.suggestedDailyBudget is three times the peak day, rounded: what to cap the budget near. payload.campaignUrl opens the campaign settings.',
    'payload.skipped: campaigns past the ratio gate that were not raised, and why. no_target (no reporting_ tier matched), excluded_tier_marker (the tier carries the ExCOS marker, target >= 1, which means the tier is kept out of cost-of-sale reporting and is not a 100% target), no_revenue, at_target.',
    'Brand and non-brand are read from the campaign name, and non-brand wins: "(LS) Non-Brand AIMax" is non-brand. Brand campaigns are out of scope entirely.',
    'Budget changes appear in change history as CAMPAIGN_BUDGET; a recent raise there is the usual cause of new headroom.',
    'Severity: high when the budget headroom is 500 or more, or the cost-of-sale ratio is 1.25 or more; medium otherwise.',
    'Measures: budget_headroom (primary; daily budget minus three times the peak day), budget_to_peak_ratio, cos_ratio.',
    'issue.firstSeen is when this check first found the headroom; the check is new, so the budget is usually older.',
  ].join('\n'),
  changeResourceTypes: ['CAMPAIGN_BUDGET', 'CAMPAIGN'],
  products: null,
};
