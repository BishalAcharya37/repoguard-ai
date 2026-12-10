import { Suspense } from 'react';
import { PublicDashboard } from '@/features/analytics';
import { ApiKeyCard } from '@/features/api-keys';
import { AuditHistory, AuditSection } from '@/features/auditing';
import { EvalResults } from './eval-results';
import { HowItWorks } from './how-it-works';

export function LandingPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="mx-auto max-w-3xl px-4 pt-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight">RepoGuard AI</h1>
        <p className="mt-3 text-zinc-400">
          An AI pull-request auditor that checks every finding against the real
          diff, so it never shows made-up results.
        </p>
        <a
          href="https://github.com/BishalAcharya37/repoguard-ai"
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block text-sm text-emerald-400 hover:underline"
        >
          View the source on GitHub
        </a>
      </header>
      {/* AuditSection reads ?audit=<id> with useSearchParams, which needs Suspense. */}
      <Suspense
        fallback={<div className="mx-auto h-40 max-w-3xl px-4 py-12" aria-hidden />}
      >
        <AuditSection />
      </Suspense>
      <PublicDashboard />
      <HowItWorks />
      <EvalResults />
      <ApiKeyCard />
      <AuditHistory />
    </main>
  );
}
