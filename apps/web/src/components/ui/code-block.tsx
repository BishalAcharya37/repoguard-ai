'use client';

import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';

export function CodeBlock({ code }: { code: string }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => copy(code)}
        className="absolute right-2 top-2 rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-4 pr-16 text-xs text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
