import {
  Controller,
  MessageEvent,
  Param,
  ParseUUIDPipe,
  Sse,
} from '@nestjs/common';
import { concat, finalize, map, Observable, of, takeWhile } from 'rxjs';
import { JobEventPayload, JobEventsService } from '../jobs/job-events.service';
import { AuditService } from './audit.service';

const TERMINAL = new Set(['COMPLETED', 'FAILED']);

@Controller('audit')
export class AuditEventsController {
  constructor(
    private readonly audit: AuditService,
    private readonly jobEvents: JobEventsService,
  ) {}

  @Sse(':id/events')
  async stream(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Observable<MessageEvent>> {
    // 1) subscribe to Redis, 2) read the current status from Postgres.
    // This order means a fast job can't slip through the gap between the two.
    const handle = await this.jobEvents.open(id);
    const job = await this.audit.getStatus(id).catch(async (err: unknown) => {
      await handle.close();
      throw err;
    });

    const snapshot: JobEventPayload = {
      jobId: job.id,
      status: job.status,
      riskScore: job.riskScore,
      error: job.error,
    };

    const live$ = handle.events.pipe(
      takeWhile((e) => !TERMINAL.has(e.status), true),
    );
    const stream$ = TERMINAL.has(job.status)
      ? of(snapshot)
      : concat(of(snapshot), live$);

    return stream$.pipe(
      finalize(() => void handle.close()),
      map((data): MessageEvent => ({ data })),
    );
  }
}
