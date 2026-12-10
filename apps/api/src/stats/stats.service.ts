import { Injectable } from '@nestjs/common';
import { Category, Prisma, Severity } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const CACHE_TTL_MS = 60_000;
const RECENT_LIMIT = 5;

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

export interface StatsResponse {
  totals: {
    auditsCompleted: number;
    reposScanned: number;
    apiKeysIssued: number;
    findingsVerified: number;
    criticalFindings: number;
  };
  byCategory: Record<Category, number>;
  bySeverity: Record<Severity, number>;
  recentPublicAudits: RecentPublicAudit[];
  generatedAt: string;
}

/** Every key is always present, so the UI never has to handle a missing bar. */
const fillCounts = <K extends string>(
  keys: readonly K[],
  counts: Map<K, number>,
): Record<K, number> =>
  Object.fromEntries(keys.map((k) => [k, counts.get(k) ?? 0])) as Record<
    K,
    number
  >;

@Injectable()
export class StatsService {
  private cache: { at: number; data: StatsResponse } | null = null;
  private inflight: Promise<StatsResponse> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  /** Cached in memory for 60s. Concurrent callers share one database run. */
  async getStats(): Promise<StatsResponse> {
    if (this.cache && Date.now() - this.cache.at < CACHE_TTL_MS) {
      return this.cache.data;
    }
    if (this.inflight) return this.inflight;

    this.inflight = this.compute()
      .then((data) => {
        this.cache = { at: Date.now(), data };
        return data;
      })
      .finally(() => {
        this.inflight = null;
      });
    return this.inflight;
  }

  private async compute(): Promise<StatsResponse> {
    const completedJobs: Prisma.AuditJobWhereInput = { status: 'COMPLETED' };
    const completedFindings: Prisma.FindingWhereInput = {
      job: { status: 'COMPLETED' },
    };

    const [
      auditsCompleted,
      repoGroups,
      apiKeysIssued,
      findingsVerified,
      criticalFindings,
      categoryRows,
      severityRows,
      recent,
    ] = await Promise.all([
      this.prisma.auditJob.count({ where: completedJobs }),
      this.prisma.auditJob.groupBy({ by: ['repoName'], where: completedJobs }),
      this.prisma.apiKey.count(),
      this.prisma.finding.count({ where: completedFindings }),
      this.prisma.finding.count({
        where: { ...completedFindings, severity: 'CRITICAL' },
      }),
      this.prisma.finding.groupBy({
        by: ['category'],
        where: completedFindings,
        _count: { _all: true },
      }),
      this.prisma.finding.groupBy({
        by: ['severity'],
        where: completedFindings,
        _count: { _all: true },
      }),
      // apiKeyId: null means the audit came from the public page, never from a
      // private CI run, so private repos are never exposed here.
      this.prisma.auditJob.findMany({
        where: { status: 'COMPLETED', apiKeyId: null },
        orderBy: { createdAt: 'desc' },
        take: RECENT_LIMIT,
        select: {
          id: true,
          repoName: true,
          prNumber: true,
          prUrl: true,
          riskScore: true,
          createdAt: true,
          _count: { select: { findings: true } },
          findings: {
            where: { severity: 'CRITICAL' },
            select: { id: true },
            take: 1,
          },
        },
      }),
    ]);

    return {
      totals: {
        auditsCompleted,
        reposScanned: repoGroups.length,
        apiKeysIssued,
        findingsVerified,
        criticalFindings,
      },
      byCategory: fillCounts(
        Object.values(Category),
        new Map(categoryRows.map((r) => [r.category, r._count._all])),
      ),
      bySeverity: fillCounts(
        Object.values(Severity),
        new Map(severityRows.map((r) => [r.severity, r._count._all])),
      ),
      recentPublicAudits: recent.map((a) => ({
        id: a.id,
        repoName: a.repoName,
        prNumber: a.prNumber,
        prUrl: a.prUrl,
        riskScore: a.riskScore,
        createdAt: a.createdAt.toISOString(),
        findingsCount: a._count.findings,
        blocked: a.findings.length > 0,
      })),
      generatedAt: new Date().toISOString(),
    };
  }
}
