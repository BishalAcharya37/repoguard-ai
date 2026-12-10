export type JobStatus =
  | 'QUEUED'
  | 'FETCHING_DIFF'
  | 'ANALYZING'
  | 'VERIFYING'
  | 'COMPLETED'
  | 'FAILED';

export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM';
export type Category = 'SECURITY' | 'CONCURRENCY' | 'RELIABILITY';

/** Response of POST /audit (202). */
export interface CreatedAudit {
  id: string;
  status: JobStatus;
}

export interface Finding {
  id: string;
  jobId: string;
  filePath: string;
  lineNumber: number;
  severity: Severity;
  category: Category;
  title: string;
  explanation: string;
  suggestedFix: string;
  createdAt: string;
}

/** Response of GET /audit/:id. */
export interface Audit {
  id: string;
  repoName: string;
  prNumber: number;
  prUrl: string;
  status: JobStatus;
  riskScore: number | null;
  summary: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
  findings: Finding[];
}

/** Each message on GET /audit/:id/events. */
export interface AuditEvent {
  jobId: string;
  status: JobStatus;
  riskScore: number | null;
  error: string | null;
}
/** One row of GET /keys/audits. BLOCKED means at least one CRITICAL finding. */
export interface AuditSummary {
  id: string;
  repoName: string;
  prNumber: number;
  prUrl: string;
  status: JobStatus;
  riskScore: number | null;
  summary: string | null;
  createdAt: string;
  blocked: boolean;
}