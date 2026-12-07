import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface ParsedPr {
  owner: string;
  repo: string;
  number: number;
  url: string;
}

const PR_URL = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/pull\/(\d+)\/?$/;

@Injectable()
export class GithubPrUrlPipe implements PipeTransform<unknown, ParsedPr> {
  transform(value: unknown): ParsedPr {
    if (typeof value !== 'string') {
      throw new BadRequestException('prUrl must be a string');
    }
    const match = PR_URL.exec(value.trim());
    if (!match) {
      throw new BadRequestException(
        'prUrl must look like https://github.com/{owner}/{repo}/pull/{number}',
      );
    }
    const [, owner, repo, num] = match;
    return {
      owner,
      repo,
      number: Number(num),
      url: `https://github.com/${owner}/${repo}/pull/${num}`,
    };
  }
}
