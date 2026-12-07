import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import * as githubPrUrlPipe from '../common/pipes/github-pr-url.pipe';
import { AuditService } from './audit.service';

@Controller('audit')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Post()
  @HttpCode(202)
  create(
    @Body('prUrl', githubPrUrlPipe.GithubPrUrlPipe)
    pr: githubPrUrlPipe.ParsedPr,
  ) {
    return this.audit.createJob(pr);
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.audit.getJob(id);
  }
}
