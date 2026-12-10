import { Controller, Get } from '@nestjs/common';
import { StatsResponse, StatsService } from './stats.service';

@Controller('stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  // Public and cached for 60s, so it is cheap. The global 60 req/min IP limit still applies.
  @Get()
  getStats(): Promise<StatsResponse> {
    return this.stats.getStats();
  }
}
