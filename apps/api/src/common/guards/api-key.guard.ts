import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { hashKey } from '../../api-keys/hash-key';
import { PrismaService } from '../../prisma/prisma.service';

export interface ApiKeyRequest extends Request {
  apiKeyId?: string;
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<ApiKeyRequest>();
    const match = /^Bearer (rg_live_[A-Za-z0-9_-]+)$/.exec(
      req.headers.authorization ?? '',
    );
    if (!match) {
      throw new UnauthorizedException('Missing or malformed API key');
    }

    // Only the hash is ever compared. The raw key is never stored.
    const record = await this.prisma.apiKey.findUnique({
      where: { keyHash: hashKey(match[1]) },
      select: { id: true },
    });
    if (!record) {
      throw new UnauthorizedException('Invalid API key');
    }

    req.apiKeyId = record.id;
    // Best effort: a failed timestamp update must not block a valid request.
    void this.prisma.apiKey
      .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
      .catch(() => undefined);
    return true;
  }
}
