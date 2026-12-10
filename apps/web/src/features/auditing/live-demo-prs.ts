export interface LiveDemoPr {
  label: string;
  url: string;
}

/**
 * Real PRs in BishalAcharya37/repoguard-ai used by the "Try Live Public PR" pills.
 * TODO: the PR numbers below are placeholders. After I open the intentional-bug PR
 * and the clean PR, will replace both URLs with the real ones.
 */
export const LIVE_DEMO_PRS: LiveDemoPr[] = [
  {
    label: 'Buggy PR (SQL injection)',
    url: 'https://github.com/BishalAcharya37/repoguard-ai/pull/1',
  },
  {
    label: 'Clean PR',
    url: 'https://github.com/BishalAcharya37/repoguard-ai/pull/2',
  },
];
