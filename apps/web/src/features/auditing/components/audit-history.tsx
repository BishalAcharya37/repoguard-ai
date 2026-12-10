'use client';

import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuditHistory } from '../hooks/use-audit-history';
import { RiskBadge } from './risk-badge';

export function AuditHistory() {
  const [apiKey, setApiKey] = useState('');
  const history = useAuditHistory();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    history.mutate(apiKey);
  };

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <h2 className="text-2xl font-semibold">Your past audits</h2>
      <p className="mt-2 text-sm text-zinc-400">
        Paste your API key to see the audits made with it. The key is kept in
        this page only and is gone when you refresh.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="rg_live_..."
          aria-label="RepoGuard API key"
          autoComplete="off"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={history.isPending || apiKey.trim() === ''}
        >
          {history.isPending ? 'Loading...' : 'Load audits'}
        </Button>
      </form>

      {history.isError && (
        <p className="mt-3 text-sm text-red-400">{history.error.message}</p>
      )}

      {history.data && history.data.length === 0 && (
        <p className="mt-4 text-sm text-zinc-400">
          No audits yet for this key.
        </p>
      )}

      {history.data && history.data.length > 0 && (
        <ul className="mt-4 divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900">
          {history.data.map((a) => (
            <li
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
            >
              <div>
                <a
                  href={a.prUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-zinc-100 hover:text-emerald-400"
                >
                  {a.repoName} #{a.prNumber}
                </a>
                <p className="text-xs text-zinc-500">
                  {new Date(a.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <RiskBadge score={a.riskScore} />
                <Badge tone={a.blocked ? 'red' : 'green'}>
                  {a.blocked ? 'BLOCKED' : 'PASS'}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
