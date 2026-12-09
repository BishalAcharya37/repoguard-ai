import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { hashKey } from '../../api-keys/hash-key';
import { PrismaService } from '../../prisma/prisma.service';
import { ApiKeyGuard, ApiKeyRequest } from './api-key.guard';

const KEY = 'rg_live_testkey123';

function makeContext(authorization?: string) {
  const req = { headers: { authorization } } as unknown as ApiKeyRequest;
  const ctx = {
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
  return { ctx, req };
}

describe('ApiKeyGuard', () => {
  let findUnique: jest.Mock;
  let update: jest.Mock;
  let guard: ApiKeyGuard;

  beforeEach(() => {
    findUnique = jest.fn();
    update = jest.fn().mockResolvedValue({});
    guard = new ApiKeyGuard({
      apiKey: { findUnique, update },
    } as unknown as PrismaService);
  });

  it('rejects a missing header', async () => {
    await expect(guard.canActivate(makeContext().ctx)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('rejects a malformed header', async () => {
    await expect(
      guard.canActivate(makeContext(`Token ${KEY}`).ctx),
    ).rejects.toThrow(UnauthorizedException);
    await expect(
      guard.canActivate(makeContext('Bearer not_a_key').ctx),
    ).rejects.toThrow(UnauthorizedException);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('rejects a key that is not in the database', async () => {
    findUnique.mockResolvedValue(null);
    await expect(
      guard.canActivate(makeContext(`Bearer ${KEY}`).ctx),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('accepts a valid key, looks it up by hash and attaches the key id', async () => {
    findUnique.mockResolvedValue({ id: 'key-1' });
    const { ctx, req } = makeContext(`Bearer ${KEY}`);

    await expect(guard.canActivate(ctx)).resolves.toBe(true);

    expect(findUnique).toHaveBeenCalledWith({
      where: { keyHash: hashKey(KEY) },
      select: { id: true },
    });
    expect(req.apiKeyId).toBe('key-1');
  });
});
