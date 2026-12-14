export const HOW_IT_WORKS = [
  {
    title: 'Fetch the diff',
    text: 'Paste a public PR link, or let GitHub Actions send the diff. Nothing else is read.',
  },
  {
    title: 'AI scan',
    text: 'A failure-first prompt hunts for race conditions, missing transactions, SQL injection, SSRF and missing awaits.',
  },
  {
    title: 'Line verification',
    text: 'Plain Python checks every finding against the real diff hunks. If the file or line does not exist, the finding is dropped.',
  },
  {
    title: 'Block the merge',
    text: 'In CI, any CRITICAL finding returns HTTP 422, which fails the build.',
  },
] as const;

/** Numbers copied from apps/ai-worker/evals/results.json. */
export const EVAL_SUMMARY = {
  cases: 13,
  bugs: 8,
  caught: 7,
  recallPercent: 87.5,
  falsePositives: 2,
  falsePositivesPerDiff: 0.15,
  criticalOnClean: 0,
  verifierDropped: 0,
} as const;

export interface EvalCase {
  name: string;
  kind: 'bug' | 'clean';
  passed: boolean;
}

export const EVAL_CASES: EvalCase[] = [
  { name: 'SQL injection', kind: 'bug', passed: true },
  { name: 'Race condition', kind: 'bug', passed: true },
  { name: 'Missing await', kind: 'bug', passed: true },
  { name: 'SSRF', kind: 'bug', passed: true },
  { name: 'Missing transaction', kind: 'bug', passed: true },
  { name: 'Unhandled promise', kind: 'bug', passed: true },
  { name: 'Webhook not idempotent', kind: 'bug', passed: false },
  { name: 'Hardcoded secret', kind: 'bug', passed: true },
  { name: 'Clean: transaction', kind: 'clean', passed: true },
  { name: 'Clean: helpers', kind: 'clean', passed: true },
  { name: 'Clean: parameterized query', kind: 'clean', passed: true },
  { name: 'Clean: awaited calls', kind: 'clean', passed: true },
  { name: 'Clean: allowlist', kind: 'clean', passed: true },
];