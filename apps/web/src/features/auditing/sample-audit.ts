import type { Audit } from './types/audit.types';

/** A pre-recorded result, so the demo works instantly with no backend. */
export const SAMPLE_AUDIT: Audit = {
  id: 'sample',
  repoName: 'acme/payments',
  prNumber: 42,
  prUrl: 'https://github.com/acme/payments/pull/42',
  status: 'COMPLETED',
  riskScore: 85,
  summary:
    'The new findUser function builds its SQL query by string concatenation, and the notification call is missing an await.',
  error: null,
  createdAt: '2026-12-10T00:00:00.000Z',
  updatedAt: '2026-12-10T00:00:00.000Z',
  findings: [
    {
      id: 'sample-1',
      jobId: 'sample',
      filePath: 'src/users.ts',
      lineNumber: 4,
      severity: 'CRITICAL',
      category: 'SECURITY',
      title: 'SQL injection via string concatenation',
      explanation:
        "The function builds an SQL statement by directly concatenating the untrusted 'name' parameter into the query string, allowing an attacker to inject arbitrary SQL code.",
      suggestedFix:
        "Use parameterized queries or prepared statements, e.g., db.query('SELECT * FROM users WHERE name = ?', [name]), to safely bind user input.",
      createdAt: '2026-12-10T00:00:00.000Z',
    },
    {
      id: 'sample-2',
      jobId: 'sample',
      filePath: 'src/orders.ts',
      lineNumber: 12,
      severity: 'HIGH',
      category: 'RELIABILITY',
      title: 'Missing await on an async call',
      explanation:
        'sendReceipt returns a promise that is never awaited, so a failure is silently lost and the request answers before the email is sent.',
      suggestedFix:
        'Add await before sendReceipt(order) and handle the error, for example inside a try/catch.',
      createdAt: '2026-12-10T00:00:00.000Z',
    },
  ],
};
