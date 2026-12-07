import { Module } from '@nestjs/common';
import { GithubModule } from '../github/github.module';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';

@Module({
  imports: [GithubModule],
  controllers: [AuditController],
  providers: [AuditService],
})
export class AuditModule {}
