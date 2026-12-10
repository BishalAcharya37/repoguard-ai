import type { Audit } from '../types/audit.types';
import { FindingCard } from './finding-card';
import { RiskBadge } from './risk-badge';

export function AuditResult({ audit }: { audit: Audit }) {
  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <RiskBadge score={audit.riskScore} />
        <span className="text-sm text-zinc-400">
          {audit.repoName} #{audit.prNumber}
        </span>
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
