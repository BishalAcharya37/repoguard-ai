import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface WorkerJob {
  jobId: string;
  diff: string;
  repoName: string;
  prNumber: number;
}

export interface WorkerFinding {
  file_path: string;
  line_number: number;
  severity: string;
  category: string;
  title: string;
  explanation: string;
  suggested_fix: string;
}

export interface WorkerAuditResponse {
  report: {
    risk_score: number;
    summary: string;
    findings: WorkerFinding[];
  };
  dropped: number;
  cached: boolean;
}

@Injectable()
export class WorkerClientService {
  constructor(private readonly config: ConfigService) {}

  private get base(): string {
    return this.config.get<string>('WORKER_URL') ?? 'http://localhost:8000';
  }

  private get secret(): string {
    return this.config.getOrThrow<string>('INTERNAL_SECRET');
  }

  async enqueue(job: WorkerJob): Promise<void> {
    let res: Response;
    try {
      res = await fetch(`${this.base}/internal/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Secret': this.secret,
        },
        body: JSON.stringify({
          job_id: job.jobId,
          diff: job.diff,
          repo_name: job.repoName,
          pr_number: job.prNumber,
        }),
        // Generous, because a free-tier worker can take a while to wake up.
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new BadGatewayException('Audit worker is unreachable');
    }

    if (!res.ok) {
      throw new BadGatewayException(`Audit worker returned ${res.status}`);
    }
  }

  /** Runs the audit and waits for the report. Used by CI, which can't poll. */
  async auditSync(input: {
    diff: string;
    repoName: string;
    prNumber: number;
  }): Promise<WorkerAuditResponse> {
    let res: Response;
    try {
      res = await fetch(`${this.base}/internal/audit-sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Secret': this.secret,
        },
        body: JSON.stringify({
          diff: input.diff,
          repo_name: input.repoName,
          pr_number: input.prNumber,
        }),
        signal: AbortSignal.timeout(120_000),
      });
    } catch {
      throw new BadGatewayException('Audit worker is unreachable');
    }

    if (!res.ok) {
      throw new BadGatewayException(`Audit worker returned ${res.status}`);
    }
    return (await res.json()) as WorkerAuditResponse;
  }
}
