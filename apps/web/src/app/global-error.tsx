'use client';

import './globals.css';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 px-4 text-center text-zinc-100">
        <h1 className="text-2xl font-semibold">RepoGuard AI hit a critical error</h1>
        <p className="text-sm text-zinc-400">Please reload the page.</p>
        <button
          onClick={reset}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-black hover:bg-emerald-400"
        >
          Reload
        </button>
      </body>
    </html>
  );
}
