// @nestjs/config v12 is ESM-only and Jest runs CommonJS. This test never needs the real one.
jest.mock('@nestjs/config', () => ({ ConfigService: class ConfigService {} }));
import { PrismaService } from '../prisma/prisma.service';
import {
  WorkerAuditResponse,
  WorkerClientService,
} from '../jobs/worker-client.service';
import { CiService, isBlocked } from './ci.service';

const finding = (severity: string) => ({
  file_path: 'src/a.ts',
  line_number: 3,
  severity,
  category: 'SECURITY',
  title: 't',
  explanation: 'e',
  suggested_fix: 'f',
});

const workerResponse = (severities: string[]): WorkerAuditResponse => ({
  report: {
    risk_score: 50,
    summary: 'summary',
    findings: severities.map(finding),
  },
  dropped: 0,
  cached: false,
});

describe('isBlocked', () => {
  it('blocks when any finding is CRITICAL', () => {
    expect(isBlocked([{ severity: 'MEDIUM' }, { severity: 'CRITICAL' }])).toBe(
      true,
    );
  });

  it('does not block on HIGH and MEDIUM only', () => {
    expect(isBlocked([{ severity: 'HIGH' }, { severity: 'MEDIUM' }])).toBe(
      false,
    );
  });

  it('does not block when there are no findings', () => {
    expect(isBlocked([])).toBe(false);
  });
});

describe('CiService', () => {
  let create: jest.Mock;
  let auditSync: jest.Mock;
  let service: CiService;

  beforeEach(() => {
    create = jest.fn().mockResolvedValue({ id: 'job-1' });
    auditSync = jest.fn();
    service = new CiService(
      { auditJob: { create } } as unknown as PrismaService,
      { auditSync } as unknown as WorkerClientService,
    );
  });

  const dto = { diff: 'diff', repoName: 'acme/api', prNumber: 7 };

  it('returns blocked: true when the worker reports a CRITICAL finding', async () => {
    auditSync.mockResolvedValue(workerResponse(['HIGH', 'CRITICAL']));
    const result = await service.audit('key-1', dto);
    expect(result.blocked).toBe(true);
    expect(result.findings).toHaveLength(2);
  });

  it('returns blocked: false when there is no CRITICAL finding', async () => {
    auditSync.mockResolvedValue(workerResponse(['HIGH']));
    const result = await service.audit('key-1', dto);
    expect(result.blocked).toBe(false);
  });

  it('saves the job under the API key that made the request', async () => {
    auditSync.mockResolvedValue(workerResponse([]));
    await service.audit('key-1', dto);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          apiKeyId: 'key-1',
          repoName: 'acme/api',
          prNumber: 7,
          status: 'COMPLETED',
        }),
      }),
    );
  });
});
