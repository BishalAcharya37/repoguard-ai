import { http } from '@/lib/http';
import type { Audit, CreatedAudit, AuditEvent, AuditSummary, } from '../types/audit.types';

export const startAudit = (prUrl: string): Promise<CreatedAudit> =>
  http<CreatedAudit>('/audit', {
    method: 'POST',
    body: JSON.stringify({ prUrl }),
  });

export const getAudit = (id: string): Promise<Audit> =>
  http<Audit>(`/audit/${id}`);
export const getKeyAudits = (apiKey: string): Promise<AuditSummary[]> =>
  http<AuditSummary[]>('/keys/audits', {
    headers: { Authorization: `Bearer ${apiKey}` },
  });