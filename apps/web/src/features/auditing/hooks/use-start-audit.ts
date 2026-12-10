import { useMutation } from '@tanstack/react-query';
import { startAudit } from '../api/audit.api';
import { prUrlSchema } from '../schemas/audit.schemas';

export function useStartAudit() {
  return useMutation({
    mutationFn: async (prUrl: string) => {
      // Validate in the browser first, so a typo never hits the API.
      const parsed = prUrlSchema.safeParse(prUrl);
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0].message);
      }
      return startAudit(parsed.data);
    },
  });
}
