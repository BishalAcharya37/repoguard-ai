import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface WorkerJob {
  jobId: string;
  diff: string;
  repoName: string;
  prNumber: number;
}

@Injectable()
export class WorkerClientService {
  constructor(private readonly config: ConfigService) {}

  async enqueue(job: WorkerJob): Promise<void> {
    const base =
      this.config.get<string>('WORKER_URL') ?? 'http://localhost:8000';
    const secret = this.config.getOrThrow<string>('INTERNAL_SECRET');

    let res: Response;
    try {
      res = await fetch(`${base}/internal/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Secret': secret,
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
}
