'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { getAudit } from '../api/audit.api';
import { useAuditStream } from '../hooks/use-audit-stream';
import { useStartAudit } from '../hooks/use-start-audit';
import { SAMPLE_AUDIT } from '../sample-audit';
import type { Audit } from '../types/audit.types';
import { AuditResult } from './audit-result';
import { PrInput } from './pr-input';
import { ProgressSteps } from './progress-steps';

export function AuditSection() {
  const [auditId, setAuditId] = useState<string | null>(null);
  const [sample, setSample] = useState<Audit | null>(null);
  const start = useStartAudit();
  const { event, connectionError } = useAuditStream(auditId);

  const completed = event?.status === 'COMPLETED';
  const audit = useQuery({
    queryKey: ['audit', auditId],
    queryFn: () => getAudit(auditId as string),
    enabled: completed && auditId !== null,
  });

  const handleSubmit = (prUrl: string) => {
    setSample(null);
    setAuditId(null);
    start.mutate(prUrl, { onSuccess: (created) => setAuditId(created.id) });
  };

  const handleSample = () => {
    setAuditId(null);
    setSample(SAMPLE_AUDIT);
  };

  const result = sample ?? audit.data;

  return (
    <section id="audit" className="mx-auto w-full max-w-3xl px-4 py-12">
      <PrInput
        onSubmit={handleSubmit}
        isLoading={start.isPending}
        error={start.error?.message}
      />

      <div className="mt-3 flex items-center gap-3">
        <Button variant="secondary" onClick={handleSample}>
          Try Sample Buggy PR
        </Button>
        <span className="text-xs text-zinc-500">
          No login needed. Shows a pre-recorded result.
        </span>
      </div>

      {sample && (
        <p className="mt-6 text-xs text-zinc-500">
          Sample result (pre-recorded). Paste a real PR link above to run a live audit.
        </p>
      )}

      {auditId && (
        <div className="mt-8">
          <ProgressSteps
            status={event?.status ?? 'QUEUED'}
            error={event?.error}
          />
          {connectionError && (
            <p className="mt-3 text-sm text-red-400">
              Lost the live connection. Refresh the page and try again.
            </p>
          )}
        </div>
      )}

      {result && <AuditResult audit={result} />}

      {audit.isError && (
        <p className="mt-6 text-sm text-red-400">
          Could not load the results: {audit.error.message}
        </p>
      )}
    </section>
  );
}
