'use client';

import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/ui/code-block';
import { useCreateApiKey } from '../hooks/use-create-api-key';
import { WorkflowSnippet } from './workflow-snippet';

export function ApiKeyCard() {
  const create = useCreateApiKey();
  const created = create.data;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <h2 className="text-2xl font-semibold">Block bad PRs in CI</h2>
      <p className="mt-2 text-sm text-zinc-400">
        Generate an API key, save it as a GitHub secret, and add the workflow.
        Any CRITICAL finding fails the build.
      </p>

      {!created && (
        <div className="mt-4">
          <Button onClick={() => create.mutate()} disabled={create.isPending}>
            {create.isPending ? 'Generating...' : 'Generate API key'}
          </Button>
          {create.isError && (
            <p className="mt-2 text-sm text-red-400">
              {create.error.message}
            </p>
          )}
        </div>
      )}

      {created && (
        <div className="mt-6 space-y-6">
          <div>
            <p className="text-sm font-medium text-zinc-200">
              1. Copy your key now. It is shown only once.
            </p>
            <div className="mt-2">
              <CodeBlock code={created.key} />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-200">
              2. In your repo, go to Settings, Secrets and variables, Actions,
              and add a secret named{' '}
              <code className="text-emerald-400">REPOGUARD_API_KEY</code> with
              that key.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-200">
              3. Add this file as{' '}
              <code className="text-emerald-400">
                .github/workflows/repoguard.yml
              </code>
              .
            </p>
            <div className="mt-2">
              <WorkflowSnippet />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
