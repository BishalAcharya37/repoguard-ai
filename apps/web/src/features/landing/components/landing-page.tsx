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
      </header>
      <AuditSection />
      <HowItWorks />
      <EvalResults />
      <ApiKeyCard />
      <AuditHistory />
    </main>
  );
}