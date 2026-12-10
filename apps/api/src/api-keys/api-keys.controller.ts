import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import * as apiKeyGuard from '../common/guards/api-key.guard';
import { ApiKeysService } from './api-keys.service';
import { ApiKeyCreatedDto } from './dto/api-key-created.dto';

@Controller('keys')
export class ApiKeysController {
  constructor(private readonly keys: ApiKeysService) {}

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
