import { Module } from '@nestjs/common';
import { JobEventsService } from './job-events.service';
import { WorkerClientService } from './worker-client.service';

@Module({
  providers: [WorkerClientService, JobEventsService],
  exports: [WorkerClientService, JobEventsService],
})
export class JobsModule {}
