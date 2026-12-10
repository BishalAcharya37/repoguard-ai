import { http } from '@/lib/http';
import type { CreatedApiKey } from '../types/api-key.types';

export const createApiKey = (): Promise<CreatedApiKey> =>
  http<CreatedApiKey>('/keys', { method: 'POST', body: '{}' });
