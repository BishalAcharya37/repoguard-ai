import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import type { Response } from 'express';
import * as apiKeyGuard from '../common/guards/api-key.guard';
import { CiService } from './ci.service';
import { CiAuditDto } from './dto/ci-audit.dto';

@Controller('v1/ci')
@UseGuards(apiKeyGuard.ApiKeyGuard)
export class CiController {
  constructor(private readonly ci: CiService) {}

  @Post('audit')
  @HttpCode(200)
  async audit(
    @Body(new ValidationPipe({ whitelist: true, transform: true }))
    dto: CiAuditDto,
    @Req() req: apiKeyGuard.ApiKeyRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.ci.audit(req.apiKeyId as string, dto);
    // 422 makes the GitHub Actions step fail, which blocks the merge.
    if (result.blocked) res.status(422);
    return result;
  }
}
