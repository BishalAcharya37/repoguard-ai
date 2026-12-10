'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { useStats } from '../hooks/use-stats';
import type { Stats } from '../types/stats.types';

interface BarRow {
  label: string;
  value: number;
  color: string;
}

const CATEGORY_ROWS: Omit<BarRow, 'value'>[] = [
  { label: 'SECURITY', color: 'bg-emerald-500' },
  { label: 'CONCURRENCY', color: 'bg-emerald-500' },
  { label: 'RELIABILITY', color: 'bg-emerald-500' },
];

const SEVERITY_ROWS: Omit<BarRow, 'value'>[] = [
  { label: 'CRITICAL', color: 'bg-red-500' },
  { label: 'HIGH', color: 'bg-orange-500' },
  { label: 'MEDIUM', color: 'bg-yellow-500' },
];

function BreakdownBars({ title, rows }: { title: string; rows: BarRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <h3 className="text-sm font-medium text-zinc-200">{title}</h3>
      <ul className="mt-3 space-y-3">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">{r.label}</span>
              <span className="text-zinc-200">{r.value}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-zinc-800">
              <div
                className={`h-2 rounded-full ${r.color}`}
                style={{
                  width: r.value === 0 ? '0%' : `${Math.max(4, (r.value / max) * 100)}%`,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DashboardBody({ stats }: { stats: Stats }) {
  const cards = [
    { label: 'PRs audited', value: stats.totals.auditsCompleted },
    { label: 'Repos scanned', value: stats.totals.reposScanned },
    { label: 'Verified findings', value: stats.totals.findingsVerified },
    { label: 'CRITICAL bugs caught', value: stats.totals.criticalFindings },
    { label: 'API keys issued', value: stats.totals.apiKeysIssued },
  ];

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <p className="text-2xl font-bold text-emerald-400">
              {c.value.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-zinc-200">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <BreakdownBars
          title="Most found bug categories"
          rows={CATEGORY_ROWS.map((r) => ({
            ...r,
            value: stats.byCategory[r.label as keyof Stats['byCategory']],
          }))}
        />
        <BreakdownBars
          title="By severity"
          rows={SEVERITY_ROWS.map((r) => ({
            ...r,
            value: stats.bySeverity[r.label as keyof Stats['bySeverity']],
          }))}
        />
      </div>

      <h3 className="mt-8 text-sm font-medium text-zinc-200">
        Recent public audits
      </h3>
      {stats.recentPublicAudits.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-400">
          No public audits yet. Be the first: paste a PR link above.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900">
          {stats.recentPublicAudits.map((a) => (
            <li key={a.id}>
              <Link
                href={`/?audit=${a.id}#audit`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-zinc-800/60"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-100">
                    {a.repoName} #{a.prNumber}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(a.createdAt).toLocaleString()} ·{' '}
                    {a.findingsCount}{' '}
                    {a.findingsCount === 1 ? 'finding' : 'findings'}
                    {a.riskScore !== null && ` · risk ${a.riskScore}/100`}
                  </p>
                </div>
                <Badge tone={a.blocked ? 'red' : 'green'}>
                  {a.blocked ? 'BLOCKED' : 'PASS'}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function PublicDashboard() {
  const { data, isPending, isError } = useStats();

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <h2 className="text-2xl font-semibold">Live stats</h2>
      <p className="mt-2 text-sm text-zinc-400">
        What RepoGuard has audited so far. Only public PR audits are listed
        below. Private CI runs are counted but never shown.
      </p>

      {isPending && (
        <div className="mt-6 grid animate-pulse grid-cols-2 gap-4 sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-zinc-900" />
          ))}
        </div>
      )}

      {isError && (
        <p className="mt-4 text-sm text-zinc-400">
          Stats are unavailable right now.
        </p>
      )}

      {data && <DashboardBody stats={data} />}
    </section>
  );
}
