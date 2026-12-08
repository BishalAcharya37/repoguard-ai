import {
  Injectable,
  Logger,
  OnModuleDestroy,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { ReplaySubject } from 'rxjs';
import { channelFor } from '../queue/queue.constants';

export interface JobEventPayload {
  jobId: string;
  status: string;
  riskScore: number | null;
  error: string | null;
}

export interface JobEventsHandle {
  events: ReplaySubject<JobEventPayload>;
  close: () => Promise<void>;
}

interface ChannelEntry {
  subjects: Set<ReplaySubject<JobEventPayload>>;
  ready: Promise<unknown>;
}

@Injectable()
export class JobEventsService implements OnModuleDestroy {
  private readonly logger = new Logger(JobEventsService.name);
  // One shared subscriber connection for all SSE clients.
  private readonly sub: Redis;
  private readonly channels = new Map<string, ChannelEntry>();

  constructor(config: ConfigService) {
    this.sub = new Redis(
      config.get<string>('REDIS_URL') ?? 'redis://localhost:6379',
    );
    this.sub.on('error', (err: Error) =>
      this.logger.error(`redis: ${err.message}`),
    );
    this.sub.on('message', (channel: string, raw: string) =>
      this.dispatch(channel, raw),
    );
  }

  /** Subscribes first, so no event is missed between this call and the DB read. */
  async open(jobId: string): Promise<JobEventsHandle> {
    const channel = channelFor(jobId);
    const events = new ReplaySubject<JobEventPayload>();

    let entry = this.channels.get(channel);
    if (!entry) {
      entry = { subjects: new Set(), ready: this.sub.subscribe(channel) };
      this.channels.set(channel, entry);
    }
    entry.subjects.add(events);

    try {
      await entry.ready;
    } catch {
      this.channels.delete(channel);
      throw new ServiceUnavailableException('Event stream is unavailable');
    }
    return { events, close: () => this.close(channel, events) };
  }

  private async close(
    channel: string,
    events: ReplaySubject<JobEventPayload>,
  ): Promise<void> {
    events.complete();
    const entry = this.channels.get(channel);
    if (!entry) return;
    entry.subjects.delete(events);
    if (entry.subjects.size === 0) {
      this.channels.delete(channel);
      await this.sub.unsubscribe(channel);
    }
  }

  private dispatch(channel: string, raw: string): void {
    const entry = this.channels.get(channel);
    if (!entry) return;
    try {
      // The worker publishes snake_case; the browser gets camelCase.
      const msg = JSON.parse(raw) as {
        job_id: string;
        status: string;
        risk_score: number | null;
        error: string | null;
      };
      const payload: JobEventPayload = {
        jobId: msg.job_id,
        status: msg.status,
        riskScore: msg.risk_score ?? null,
        error: msg.error ?? null,
      };
      entry.subjects.forEach((s) => s.next(payload));
    } catch {
      this.logger.warn(`ignored malformed event on ${channel}`);
    }
  }

  onModuleDestroy(): void {
    this.sub.disconnect();
  }
}
