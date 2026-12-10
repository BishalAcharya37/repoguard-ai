import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import * as apiKeyGuard from '../common/guards/api-key.guard';
import { ApiKeysService } from './api-keys.service';
import { ApiKeyCreatedDto } from './dto/api-key-created.dto';

@Controller('keys')
export class ApiKeysController {
  constructor(private readonly keys: ApiKeysService) {}

  // Anyone can create a key without logging in, so limit it to stop key spam.
  @Throttle({ default: { limit: 10, ttl: 3_600_000 } })
  @Post()
  create(): Promise<ApiKeyCreatedDto> {
    return this.keys.create();
  }

  @Get('audits')
  @UseGuards(apiKeyGuard.ApiKeyGuard)
  listAudits(@Req() req: apiKeyGuard.ApiKeyRequest) {
    return this.keys.listAudits(req.apiKeyId as string);
  }
}
