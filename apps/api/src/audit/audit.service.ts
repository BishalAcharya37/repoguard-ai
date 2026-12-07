import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ParsedPr } from '../common/pipes/github-pr-url.pipe';
import { GithubService } from '../github/github.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly github: GithubService,
  ) {}

  async createJob(pr: ParsedPr) {
    // Fetch first: a bad or private PR fails fast and leaves no junk job row.
    const diff = await this.github.fetchDiff(pr);

    const job = await this.prisma.auditJob.create({
      data: {
        repoName: `${pr.owner}/${pr.repo}`,
        prNumber: pr.number,
        prUrl: pr.url,
      },
      select: { id: true, status: true },
    });

    // TODO (step 5): send { jobId, diff } to the worker's POST /internal/jobs.
    this.logger.log(
      `job ${job.id} queued (${pr.owner}/${pr.repo}#${pr.number}, ${diff.length} chars)`,
    );

    return job;
  }

  async getJob(id: string) {
    const job = await this.prisma.auditJob.findUnique({
      where: { id },
      include: { findings: true },
    });
    if (!job) throw new NotFoundException('Audit not found');
    return job;
  }
}
