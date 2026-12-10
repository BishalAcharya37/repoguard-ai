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

  /** The latest audits made with this key. BLOCKED means at least one CRITICAL finding. */
  async listAudits(apiKeyId: string) {
    const jobs = await this.prisma.auditJob.findMany({
      where: { apiKeyId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        repoName: true,
        prNumber: true,
        prUrl: true,
        status: true,
        riskScore: true,
        summary: true,
        createdAt: true,
        findings: {
          where: { severity: 'CRITICAL' },
          select: { id: true },
        },
      },
    });

    return jobs.map(({ findings, ...job }) => ({
      ...job,
      blocked: findings.length > 0,
    }));
  }
}
