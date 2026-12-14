import { Suspense } from 'react';
import { PublicDashboard } from '@/features/analytics';
import { ApiKeyCard } from '@/features/api-keys';
import { AuditHistory, AuditSection } from '@/features/auditing';
import { EvalResults } from './eval-results';
import { HowItWorks } from './how-it-works';
import { Hero } from './hero';

export function LandingPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <Hero />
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
      <footer className="mx-auto max-w-3xl border-t border-zinc-800 px-4 py-8 text-center text-xs text-zinc-500">
        RepoGuard AI. Built to be honest about what it finds.{' '}
        <a
          href="https://github.com/BishalAcharya37/repoguard-ai"
          target="_blank"
          rel="noreferrer"
          className="text-emerald-400 hover:underline"
        >
          Source on GitHub
        </a>
      </footer>
    </main>
  );
}