import { useMutation } from '@tanstack/react-query';
import { getKeyAudits } from '../api/audit.api';

export function useAuditHistory() {
  return useMutation({
    mutationFn: (apiKey: string) => getKeyAudits(apiKey.trim()),
  });
}
