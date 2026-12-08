import { Module } from '@nestjs/common';
import { GithubModule } from '../github/github.module';
import { JobsModule } from '../jobs/jobs.module';
import { AuditEventsController } from './audit-events.controller';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';

@Module({
  imports: [GithubModule, JobsModule],
  controllers: [AuditController, AuditEventsController],
  providers: [AuditService],
})
export class AuditModule {}
