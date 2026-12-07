import {
  BadGatewayException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ParsedPr } from '../common/pipes/github-pr-url.pipe';

const MAX_DIFF_CHARS = 500_000;

@Injectable()
export class GithubService {
  constructor(private readonly config: ConfigService) {}

  async fetchDiff(pr: ParsedPr): Promise<string> {
    const url = `https://api.github.com/repos/${pr.owner}/${pr.repo}/pulls/${pr.number}`;
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3.diff',
      'User-Agent': 'repoguard-ai',
    };
    const token = this.config.get<string>('GITHUB_TOKEN');
    if (token) headers.Authorization = `Bearer ${token}`;

    let res: Response;
    try {
      res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
    } catch {
      throw new BadGatewayException('Could not reach GitHub');
    }

    if (res.status === 404) {
      throw new NotFoundException('PR not found, or the repo is not public');
    }
    if (res.status === 403 || res.status === 429) {
      throw new BadGatewayException(
        'GitHub rate limit reached, try again later',
      );
    }
    if (!res.ok) {
      throw new BadGatewayException(`GitHub returned ${res.status}`);
    }

    const diff = await res.text();
    if (diff.length > MAX_DIFF_CHARS) {
      throw new PayloadTooLargeException('Diff is too large to audit');
    }
    if (diff.trim().length === 0) {
      throw new NotFoundException('PR has an empty diff');
    }
    return diff;
  }
}
