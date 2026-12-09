import { Injectable } from '@nestjs/common';
import { Category, Severity } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  WorkerClientService,
  WorkerFinding,
} from '../jobs/worker-client.service';
import { CiAuditDto } from './dto/ci-audit.dto';

/** The gate rule: any CRITICAL finding blocks the merge. */
export const isBlocked = (findings: { severity: string }[]): boolean =>
  findings.some((f) => f.severity === 'CRITICAL');

@Injectable()
export class CiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly worker: WorkerClientService,
  ) {}

  async audit(apiKeyId: string, dto: CiAuditDto) {
    const result = await this.worker.auditSync({
      diff: dto.diff,
      repoName: dto.repoName,
      prNumber: dto.prNumber,
    });
    const { report } = result;

    const job = await this.prisma.auditJob.create({
      data: {
        apiKeyId,
        repoName: dto.repoName,
        prNumber: dto.prNumber,
        prUrl: `https://github.com/${dto.repoName}/pull/${dto.prNumber}`,
        status: 'COMPLETED',
        riskScore: report.risk_score,
        summary: report.summary,
        findings: {
          create: report.findings.map((f: WorkerFinding) => ({
            filePath: f.file_path,
            lineNumber: f.line_number,
            severity: f.severity as Severity,
            category: f.category as Category,
            title: f.title,
            explanation: f.explanation,
            suggestedFix: f.suggested_fix,
          })),
        },
      },
      select: { id: true },
    });

    return {
      jobId: job.id,
      blocked: isBlocked(report.findings),
      riskScore: report.risk_score,
      summary: report.summary,
      dropped: result.dropped,
      cached: result.cached,
      findings: report.findings.map((f) => ({
        filePath: f.file_path,
        lineNumber: f.line_number,
        severity: f.severity,
        category: f.category,
        title: f.title,
        explanation: f.explanation,
        suggestedFix: f.suggested_fix,
      })),
    };
  }
}
