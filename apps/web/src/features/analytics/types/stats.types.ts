export type StatsCategory = 'SECURITY' | 'CONCURRENCY' | 'RELIABILITY';
export type StatsSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export interface RecentPublicAudit {
  id: string;
  repoName: string;
  prNumber: number;
  prUrl: string;
  riskScore: number | null;
  createdAt: string;
  findingsCount: number;
  blocked: boolean;
}

/** Response of GET /stats. */
export interface Stats {
  totals: {
    auditsCompleted: number;
    reposScanned: number;
    apiKeysIssued: number;
    findingsVerified: number;
    criticalFindings: number;
  };
  byCategory: Record<StatsCategory, number>;
  bySeverity: Record<StatsSeverity, number>;
  recentPublicAudits: RecentPublicAudit[];
  generatedAt: string;
}
