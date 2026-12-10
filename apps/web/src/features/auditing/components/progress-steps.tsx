import type { JobStatus } from '../types/audit.types';

const STEPS = ['Fetching diff', 'AI scan', 'Line verification'];

// How far along each status is. The diff is fetched before the job row
// exists, so a QUEUED job is already past most of step 0.
const RANK: Record<JobStatus, number> = {
  QUEUED: 0,
  FETCHING_DIFF: 0,
  ANALYZING: 1,
  VERIFYING: 2,
  COMPLETED: 3,
  FAILED: -1,
};

interface ProgressStepsProps {
  status: JobStatus | null;
  error?: string | null;
}

export function ProgressSteps({ status, error }: ProgressStepsProps) {
  if (status === 'FAILED') {
    return (
      <p className="rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Audit failed{error ? `: ${error}` : '.'}
      </p>
    );
  }

  const rank = status ? RANK[status] : 0;

  return (
    <ol className="space-y-3">
      {STEPS.map((label, i) => {
        const done = rank > i;
        const active = rank === i;
        return (
          <li key={label} className="flex items-center gap-3 text-sm">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                done
                  ? 'bg-emerald-500 text-black'
                  : active
                    ? 'border-2 border-emerald-500 border-t-transparent animate-spin'
                    : 'border border-zinc-700 text-zinc-600'
              }`}
            >
              {done ? '✓' : active ? '' : i + 1}
            </span>
            <span
              className={
                done || active ? 'text-zinc-100' : 'text-zinc-500'
              }
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
