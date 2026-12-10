import { Badge } from '@/components/ui/badge';
import type { Finding, Severity } from '../types/audit.types';

const SEVERITY_TONE: Record<Severity, 'red' | 'orange' | 'yellow'> = {
  CRITICAL: 'red',
  HIGH: 'orange',
  MEDIUM: 'yellow',
};

export function FindingCard({ finding }: { finding: Finding }) {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={SEVERITY_TONE[finding.severity]}>{finding.severity}</Badge>
        <Badge>{finding.category}</Badge>
        <code className="text-xs text-zinc-400">
          {finding.filePath}:{finding.lineNumber}
        </code>
      </div>

      <h3 className="mt-3 text-base font-semibold text-zinc-100">
        {finding.title}
      </h3>
      <p className="mt-1 text-sm text-zinc-400">{finding.explanation}</p>

      <div className="mt-3 rounded-lg border border-emerald-900 bg-emerald-950/30 p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-emerald-400">
          Suggested fix
        </p>
        <p className="mt-1 text-sm text-zinc-200">{finding.suggestedFix}</p>
      </div>
    </article>
  );
}
