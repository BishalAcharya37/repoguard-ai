import { http } from '@/lib/http';
import type { Stats } from '../types/stats.types';

export const getStats = (): Promise<Stats> => http<Stats>('/stats');
