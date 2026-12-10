import { useQuery } from '@tanstack/react-query';
import { getStats } from '../api/stats.api';

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: getStats,
    // The API caches for 60s, so asking more often gains nothing.
    staleTime: 60_000,
  });
}
