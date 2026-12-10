'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { getAudit } from '../api/audit.api';
import { useAuditStream } from '../hooks/use-audit-stream';
import { useStartAudit } from '../hooks/use-start-audit';
import { LIVE_DEMO_PRS } from '../live-demo-prs';
import { SAMPLE_AUDIT } from '../sample-audit';
import type { Audit } from '../types/audit.types';
import { AuditResult } from './audit-result';
import { PrInput } from './pr-input';
import { ProgressSteps } from './progress-steps';

export function AuditSection() {
  const router = useRouter();
  const sharedId = useSearchParams().get('audit');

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

  // A shared link (/?audit=<id>) shows a finished audit without running anything.
  const showShared = sharedId !== null && auditId === null && sample === null;
  const shared = useQuery({
    queryKey: ['audit', sharedId],
    queryFn: () => getAudit(sharedId as string),
    enabled: showShared,
    retry: false,
  });

  // Starting something new replaces the shared link, so the address bar stays honest.
  const clearSharedLink = () => {
    if (sharedId) router.replace('/', { scroll: false });
  };

  const handleSubmit = (prUrl: string) => {
    clearSharedLink();
    setSample(null);
    setAuditId(null);
    start.mutate(prUrl, { onSuccess: (created) => setAuditId(created.id) });
  };

  const handleSample = () => {
    clearSharedLink();
    setAuditId(null);
    setSample(SAMPLE_AUDIT);
  };

  const sharedAudit = shared.data?.status === 'COMPLETED' ? shared.data : null;
  const result = sample ?? (auditId ? audit.data : sharedAudit);

  return (
    <section id="audit" className="mx-auto w-full max-w-3xl px-4 py-12">
      <PrInput
        onSubmit={handleSubmit}
        isLoading={start.isPending}
        error={start.error?.message}
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-500">Try Live Public PR:</span>
        {LIVE_DEMO_PRS.map((pr) => (
          <button
            key={pr.url}
            type="button"
            disabled={start.isPending}
            onClick={() => handleSubmit(pr.url)}
            className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-200 transition-colors hover:border-emerald-500 hover:text-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pr.label}
          </button>
        ))}
      </div>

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

      {showShared && shared.isLoading && (
        <p className="mt-6 text-sm text-zinc-400">Loading shared audit...</p>
      )}

      {showShared && shared.isError && (
        <p className="mt-6 text-sm text-red-400">
          This shared audit could not be found. The link may be wrong.
        </p>
      )}

      {showShared && shared.data && shared.data.status !== 'COMPLETED' && (
        <p className="mt-6 text-sm text-zinc-400">
          This audit has not finished (status: {shared.data.status}). Refresh in
          a moment.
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