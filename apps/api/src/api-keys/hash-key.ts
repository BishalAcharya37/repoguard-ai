import { createHash } from 'crypto';

export const hashKey = (key: string): string =>
  createHash('sha256').update(key).digest('hex');
