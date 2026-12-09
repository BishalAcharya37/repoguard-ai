import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ApiKeyCreatedDto } from './dto/api-key-created.dto';
import { hashKey } from './hash-key';

@Injectable()
export class ApiKeysService {
  constructor(private readonly prisma: PrismaService) {}

  async create(): Promise<ApiKeyCreatedDto> {
    const key = `rg_live_${randomBytes(24).toString('base64url')}`;
    const record = await this.prisma.apiKey.create({
      data: { keyHash: hashKey(key), prefix: key.slice(0, 12) },
      select: { id: true, prefix: true, createdAt: true },
    });
    return { ...record, key };
  }
}
