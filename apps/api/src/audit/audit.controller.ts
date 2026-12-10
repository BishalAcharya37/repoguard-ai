import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import * as githubPrUrlPipe from '../common/pipes/github-pr-url.pipe';
import { AuditService } from './audit.service';

@Controller('audit')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  // Each audit costs LLM tokens, so this is the tightest limit: 10 per minute per IP.
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post()
  @HttpCode(202)
  create(
    @Body('prUrl', githubPrUrlPipe.GithubPrUrlPipe)
    pr: githubPrUrlPipe.ParsedPr,
  ) {
    return this.audit.createJob(pr);
  }

  @Get(':id')
  getOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.audit.getJob(id);
  }
}
