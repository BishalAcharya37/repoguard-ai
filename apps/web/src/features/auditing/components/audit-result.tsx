'use client';

import { Button } from '@/components/ui/button';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import type { Audit } from '../types/audit.types';
import { FindingCard } from './finding-card';
import { RiskBadge } from './risk-badge';

export function AuditResult({ audit }: { audit: Audit }) {
  const { copied, copy } = useCopyToClipboard();
  // The pre-recorded sample has no real page behind it, so it can't be shared.
  const canShare = audit.id !== 'sample';

  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <RiskBadge score={audit.riskScore} />
        <span className="text-sm text-zinc-400">
          {audit.repoName} #{audit.prNumber}
        </span>
        {canShare && (
          <Button
            variant="secondary"
            className="ml-auto"
            onClick={() =>
              copy(`${window.location.origin}/?audit=${audit.id}`)
            }
          >
            {copied ? 'Link copied' : 'Copy share link'}
          </Button>
        )}
      </div>
      {audit.summary && (
        <p className="text-sm text-zinc-300">{audit.summary}</p>
      )}
      {audit.findings.length === 0 ? (
        <p className="rounded-lg border border-emerald-900 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-300">
          No verified issues found in this PR.
        </p>
      ) : (
        audit.findings.map((f) => <FindingCard key={f.id} finding={f} />)
      )}
    </div>
  );
}
